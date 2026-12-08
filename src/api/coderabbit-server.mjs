const DEFAULT_API_HOST = 'https://api.coderabbit.ai';
const ALLOWED_API_HOSTS = new Set([
  'https://api.coderabbit.ai',
  'https://api.eu.coderabbit.ai',
]);
const MAX_INSTRUCTIONS_LENGTH = 4000;
const AGENT_VALIDATION_INSTRUCTIONS = [
  'You are modifying the Postal Portal repository for an administrator.',
  'Keep changes limited to the requested feature and its necessary tests/docs.',
  'Never add, print, or expose credentials, tokens, or private user data.',
  'Do not modify deployment secrets or bypass access controls.',
  'Before finishing, run npm ci, npm run lint, npx tsc --noEmit, and npm test --if-present.',
  'Report each command and its actual exit status. Do not claim a check passed if it was not run.',
  'The result will be delivered only as a pull request; never merge it.',
].join('\n');

export class AgentError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'AgentError';
    this.status = status;
    this.code = code;
  }
}

function readBase64Url(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error('Invalid base64url value.');
  }
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodeJsonSegment(value) {
  return JSON.parse(new TextDecoder().decode(readBase64Url(value)));
}

function isAudienceAllowed(audience, expected) {
  return Array.isArray(audience)
    ? audience.includes(expected)
    : audience === expected;
}

export async function authorizeRequest(request, env = process.env) {
  const secret = env.POSTAL_API_JWT_SECRET?.trim();
  const issuer = env.POSTAL_API_JWT_ISSUER?.trim();
  const audience = env.POSTAL_API_JWT_AUDIENCE?.trim();

  if (!secret || secret.length < 32 || !issuer || !audience) {
    throw new AgentError(
      503,
      'auth_not_configured',
      'La autorización no está configurada en el servidor.',
    );
  }

  const authorization = request.headers.get('authorization');
  const tokenMatch = authorization?.match(/^Bearer\s+([^\s]+)$/i);
  if (!tokenMatch) {
    throw new AgentError(401, 'unauthorized', 'Inicia sesión para continuar.');
  }

  try {
    const parts = tokenMatch[1].split('.');
    if (parts.length !== 3) throw new Error('Malformed JWT.');

    const header = decodeJsonSegment(parts[0]);
    const claims = decodeJsonSegment(parts[1]);
    if (header.alg !== 'HS256') throw new Error('Unsupported JWT algorithm.');

    const key = await globalThis.crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const isSignatureValid = await globalThis.crypto.subtle.verify(
      'HMAC',
      key,
      readBase64Url(parts[2]),
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
    );
    if (!isSignatureValid) throw new Error('Invalid JWT signature.');

    const now = Math.floor(Date.now() / 1000);
    if (
      typeof claims.exp !== 'number' ||
      claims.exp <= now ||
      (typeof claims.nbf === 'number' && claims.nbf > now) ||
      claims.iss !== issuer ||
      !isAudienceAllowed(claims.aud, audience)
    ) {
      throw new Error('JWT claims are invalid or expired.');
    }

    return { subject: typeof claims.sub === 'string' ? claims.sub : null };
  } catch (error) {
    if (error instanceof AgentError) throw error;
    throw new AgentError(401, 'invalid_session', 'La sesión no es válida o expiró.');
  }
}

export function getCodeRabbitConfig(env = process.env) {
  const apiKey = env.CODERABBIT_API_KEY?.trim();
  const repositoryId = env.CODERABBIT_REPOSITORY_ID?.trim();
  const branch = env.CODERABBIT_BRANCH?.trim();
  const apiHost = (env.CODERABBIT_API_HOST?.trim() || DEFAULT_API_HOST).replace(/\/$/, '');
  const orgId = env.CODERABBIT_ORG_ID?.trim();
  const orgName = env.CODERABBIT_ORG_NAME?.trim();

  if (!apiKey || !repositoryId || !branch) {
    throw new AgentError(
      503,
      'coderabbit_not_configured',
      'CodeRabbit aún no está configurado para este despliegue.',
    );
  }
  if (!ALLOWED_API_HOSTS.has(apiHost)) {
    throw new AgentError(503, 'invalid_coderabbit_host', 'El servidor de CodeRabbit configurado no es válido.');
  }
  if (orgId && orgName) {
    throw new AgentError(503, 'invalid_coderabbit_org', 'Configura CODERABBIT_ORG_ID o CODERABBIT_ORG_NAME, no ambos.');
  }

  return { apiKey, repositoryId, branch, apiHost, orgId, orgName };
}

async function requestCodeRabbit(path, options = {}, env = process.env, fetchImpl = fetch) {
  const config = getCodeRabbitConfig(env);
  const response = await fetchImpl(`${config.apiHost}/v1${path}`, {
    ...options,
    headers: {
      'x-coderabbitai-api-key': config.apiKey,
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  const text = await response.text();
  let payload;
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = {};
  }
  if (!response.ok) {
    const code = typeof payload?.error?.code === 'string' ? payload.error.code : 'coderabbit_request_failed';
    const status = response.status === 429 ? 429 : response.status >= 500 ? 502 : response.status;
    throw new AgentError(status, code, 'CodeRabbit no pudo completar la solicitud.');
  }
  return payload;
}

function organizationFields(config) {
  if (config.orgId) return { org_id: config.orgId };
  if (config.orgName) return { org_name: config.orgName };
  return {};
}

export async function createCodingTask(
  { instructions, clientRequestId },
  env = process.env,
  fetchImpl = fetch,
) {
  const config = getCodeRabbitConfig(env);
  if (typeof instructions !== 'string' || !instructions.trim() || instructions.length > MAX_INSTRUCTIONS_LENGTH) {
    throw new AgentError(400, 'invalid_instructions', 'La solicitud debe tener entre 1 y 4000 caracteres.');
  }
  if (typeof clientRequestId !== 'string' || !clientRequestId.trim() || clientRequestId.length > 200) {
    throw new AgentError(400, 'invalid_request_id', 'El identificador de solicitud no es válido.');
  }

  const payload = await requestCodeRabbit(
    '/code/tasks',
    {
      method: 'POST',
      body: JSON.stringify({
        repository_id: config.repositoryId,
        branch: config.branch,
        instructions: `${AGENT_VALIDATION_INSTRUCTIONS}\n\nAdministrator request:\n${instructions.trim()}`,
        mode: 'code',
        client_request_id: clientRequestId,
        ...organizationFields(config),
      }),
    },
    env,
    fetchImpl,
  );
  if (!payload?.task || typeof payload.task.task_id !== 'string') {
    throw new AgentError(502, 'invalid_coderabbit_response', 'CodeRabbit devolvió una respuesta inesperada.');
  }
  return payload;
}

export async function getCodingTask(taskId, env = process.env, fetchImpl = fetch) {
  if (typeof taskId !== 'string' || !/^[A-Za-z0-9_-]{1,200}$/.test(taskId)) {
    throw new AgentError(400, 'invalid_task_id', 'El identificador de tarea no es válido.');
  }
  const payload = await requestCodeRabbit(
    `/code/tasks/${encodeURIComponent(taskId)}`,
    { method: 'GET' },
    env,
    fetchImpl,
  );
  if (payload?.task) return payload.task;
  if (typeof payload?.task_id === 'string') return payload;
  throw new AgentError(502, 'invalid_coderabbit_response', 'CodeRabbit devolvió una respuesta inesperada.');
}

export async function deliverCodingTask(taskId, env = process.env, fetchImpl = fetch) {
  const task = await getCodingTask(taskId, env, fetchImpl);
  if (typeof task.pull_request_url === 'string' && task.pull_request_url) {
    return { task };
  }
  if (task.status !== 'patch_ready') {
    throw new AgentError(409, 'patch_not_ready', 'La tarea todavía no tiene un parche listo para entregar.');
  }

  const config = getCodeRabbitConfig(env);
  const payload = await requestCodeRabbit(
    `/code/tasks/${encodeURIComponent(taskId)}/delivery`,
    {
      method: 'POST',
      body: JSON.stringify({
        delivery_mode: 'stacked_pr',
        ...organizationFields(config),
      }),
    },
    env,
    fetchImpl,
  );
  const deliveredTask = payload?.task ?? payload;
  if (!deliveredTask || typeof deliveredTask !== 'object') {
    throw new AgentError(502, 'invalid_coderabbit_response', 'CodeRabbit devolvió una respuesta inesperada al crear el pull request.');
  }
  return { task: deliveredTask };
}

export function toPublicTask(task) {
  return {
    task_id: task.task_id,
    status: task.status,
    turn_status: task.turn_status,
    pull_request_url: task.pull_request_url,
    plan_version: task.plan_version,
  };
}

export function toErrorResponse(error) {
  const status = error instanceof AgentError ? error.status : 500;
  const code = error instanceof AgentError ? error.code : 'internal_error';
  const message = error instanceof AgentError
    ? error.message
    : 'Ocurrió un error al procesar la solicitud.';
  return Response.json({ error: { code, message } }, { status });
}
