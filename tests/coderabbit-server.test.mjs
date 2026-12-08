import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import {
  AgentError,
  authorizeRequest,
  createCodingTask,
  deliverCodingTask,
  getCodeRabbitConfig,
} from '../src/api/coderabbit-server.mjs';

const jwtSecret = 'test-only-secret-with-enough-entropy';
const baseEnv = {
  CODERABBIT_API_KEY: 'test-coderabbit-key',
  CODERABBIT_REPOSITORY_ID: '987654321',
  CODERABBIT_BRANCH: 'main',
  CODERABBIT_API_HOST: 'https://api.coderabbit.ai',
  POSTAL_API_JWT_SECRET: jwtSecret,
  POSTAL_API_JWT_ISSUER: 'postal-api',
  POSTAL_API_JWT_AUDIENCE: 'postal-app',
  POSTAL_API_ROLE_CLAIM: 'role',
  POSTAL_API_ADMIN_ROLE: 'Admin',
};

function encodeBase64Url(value) {
  return Buffer.from(value).toString('base64url');
}

async function makeToken(claims, secret = jwtSecret) {
  const header = encodeBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = encodeBase64Url(JSON.stringify(claims));
  const signingInput = `${header}.${payload}`;
  const key = await webcrypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await webcrypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(signingInput),
  );
  return `${signingInput}.${Buffer.from(signature).toString('base64url')}`;
}

function makeRequest(token) {
  return new Request('https://agent.example/api/coderabbit/tasks', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

test('requires server credentials and a fixed repository configuration', () => {
  assert.throws(
    () => getCodeRabbitConfig({ ...baseEnv, CODERABBIT_API_KEY: '' }),
    (error) => error instanceof AgentError && error.status === 503,
  );
  assert.throws(
    () =>
      getCodeRabbitConfig({
        ...baseEnv,
        CODERABBIT_API_HOST: 'http://127.0.0.1:8080',
      }),
    (error) => error instanceof AgentError && error.status === 503,
  );
});

test('creates a code task only for the configured repository and branch', async () => {
  let calledUrl;
  let calledOptions;
  const fetchImpl = async (url, options) => {
    calledUrl = String(url);
    calledOptions = options;
    return Response.json({
      task: { task_id: 'task-123', status: 'queued' },
      created: true,
    });
  };

  const result = await createCodingTask(
    { instructions: 'Add a settings screen', clientRequestId: 'request-123' },
    baseEnv,
    fetchImpl,
  );

  assert.equal(result.task.task_id, 'task-123');
  assert.equal(calledUrl, 'https://api.coderabbit.ai/v1/code/tasks');
  assert.equal(calledOptions.headers['x-coderabbitai-api-key'], 'test-coderabbit-key');
  const body = JSON.parse(calledOptions.body);
  assert.equal(body.repository_id, '987654321');
  assert.equal(body.branch, 'main');
  assert.equal(body.mode, 'code');
  assert.equal(body.client_request_id, 'request-123');
  assert.match(body.instructions, /npm run lint/);
  assert.match(body.instructions, /npx tsc --noEmit/);
});

test('rejects requests without a valid JWT', async () => {
  await assert.rejects(
    authorizeRequest(makeRequest('not-a-jwt'), baseEnv),
    (error) => error instanceof AgentError && error.status === 401,
  );

  const userToken = await makeToken({
    sub: 'user-1',
    iss: 'postal-api',
    aud: 'postal-app',
    exp: Math.floor(Date.now() / 1000) + 300,
    role: 'User',
  });
  await assert.doesNotReject(authorizeRequest(makeRequest(userToken), baseEnv));
});

test('accepts a correctly signed, unexpired JWT only', async () => {
  const userToken = await makeToken({
    sub: 'user-1',
    iss: 'postal-api',
    aud: 'postal-app',
    exp: Math.floor(Date.now() / 1000) + 300,
    role: 'User',
  });
  await assert.doesNotReject(authorizeRequest(makeRequest(userToken), baseEnv));

  const expiredToken = await makeToken({
    sub: 'user-1',
    iss: 'postal-api',
    aud: 'postal-app',
    exp: Math.floor(Date.now() / 1000) - 30,
    role: 'User',
  });
  await assert.rejects(
    authorizeRequest(makeRequest(expiredToken), baseEnv),
    (error) => error instanceof AgentError && error.status === 401,
  );
});

test('delivers only a ready patch as a pull request, never directly to main', async () => {
  const calls = [];
  const fetchImpl = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    if (String(url).endsWith('/v1/code/tasks/task-123')) {
      return Response.json({ task: { task_id: 'task-123', status: 'patch_ready' } });
    }
    return Response.json({
      task: {
        task_id: 'task-123',
        status: 'completed',
        pull_request_url: 'https://github.com/example/postal/pull/7',
      },
    });
  };

  const result = await deliverCodingTask('task-123', baseEnv, fetchImpl);

  assert.equal(
    result.task.pull_request_url,
    'https://github.com/example/postal/pull/7',
  );
  assert.equal(calls.length, 2);
  assert.equal(calls[1].options.method, 'POST');
  assert.deepEqual(JSON.parse(calls[1].options.body), {
    delivery_mode: 'stacked_pr',
  });
});

test('does not deliver a task before its patch is ready', async () => {
  let callCount = 0;
  const fetchImpl = async () => {
    callCount += 1;
    return Response.json({ task: { task_id: 'task-123', status: 'running' } });
  };

  await assert.rejects(
    deliverCodingTask('task-123', baseEnv, fetchImpl),
    (error) => error instanceof AgentError && error.status === 409,
  );
  assert.equal(callCount, 1);
});
