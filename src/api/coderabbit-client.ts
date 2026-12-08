import { Platform } from 'react-native';
import { getAccessToken } from '@/api/session';

export type CodeTask = {
  task_id: string;
  status: string;
  turn_status?: string;
  pull_request_url?: string;
  plan_version?: number | null;
};

const MOCK_MODE = '__MOCK__';

function getAgentBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_CODERABBIT_AGENT_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (Platform.OS === 'web') return MOCK_MODE;
  throw new Error('Falta configurar EXPO_PUBLIC_CODERABBIT_AGENT_URL para la app móvil.');
}

// Mock state for development
let mockTask: CodeTask | null = null;
let mockStatusIndex = 0;
const MOCK_STATUSES: CodeTask['status'][] = ['queued', 'running', 'revising', 'applying', 'patch_ready', 'completed'];

function resetMock() {
  mockTask = null;
  mockStatusIndex = 0;
}

async function mockRequest<T>(path: string, method: 'GET' | 'POST', body?: unknown): Promise<T> {
  // Simulate network delay
  await new Promise(r => setTimeout(r, 300));

  if (method === 'POST' && path === '/tasks') {
    // Create task
    void (body as { instructions?: string })?.instructions;
    const clientRequestId = (body as { clientRequestId?: string })?.clientRequestId || `mock-${Date.now()}`;
    mockTask = {
      task_id: clientRequestId,
      status: 'queued',
      turn_status: 'queued',
    };
    mockStatusIndex = 0;
    return { task: mockTask } as T;
  }

  if (method === 'GET' && path.startsWith('/tasks/') && !path.includes('/delivery')) {
    // Get task status
    if (!mockTask) {
      throw new Error('Task not found');
    }
    // Progress status on each poll
    if (mockStatusIndex < MOCK_STATUSES.length - 1) {
      mockStatusIndex++;
      mockTask = { ...mockTask, status: MOCK_STATUSES[mockStatusIndex] };
    }
    if (mockTask.status === 'patch_ready' && !mockTask.pull_request_url) {
      mockTask = { ...mockTask, pull_request_url: 'https://github.com/tu-usuario/tu-repo/pull/123' };
    }
    return { task: mockTask } as T;
  }

  if (method === 'POST' && path.includes('/delivery')) {
    // Deliver task
    if (!mockTask) {
      throw new Error('Task not found');
    }
    mockTask = {
      ...mockTask,
      status: 'completed',
      pull_request_url: mockTask.pull_request_url || 'https://github.com/tu-usuario/tu-repo/pull/123',
    };
    return { task: mockTask } as T;
  }

  throw new Error(`Mock: unknown endpoint ${method} ${path}`);
}

async function agentRequest<T>(path: string, method: 'GET' | 'POST', body?: unknown): Promise<T> {
  const baseUrl = getAgentBaseUrl();
  
  if (baseUrl === MOCK_MODE) {
    return mockRequest<T>(path, method, body);
  }

  const accessToken = await getAccessToken();
  if (!accessToken) throw new Error('Inicia sesión para continuar.');

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/coderabbit${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error('No se pudo conectar con el servicio del agente.');
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      payload.error &&
      typeof payload.error === 'object' &&
      'message' in payload.error &&
      typeof payload.error.message === 'string'
        ? payload.error.message
        : `La solicitud falló (${response.status}).`;
    throw new Error(message);
  }
  return payload as T;
}

export async function createCodeTask(instructions: string, clientRequestId: string) {
  return agentRequest<{ task: CodeTask }>('/tasks', 'POST', {
    instructions,
    clientRequestId,
  });
}

export async function getCodeTask(taskId: string) {
  return agentRequest<{ task: CodeTask }>(`/tasks/${encodeURIComponent(taskId)}`, 'GET');
}

export async function deliverCodeTask(taskId: string) {
  return agentRequest<{ task: CodeTask }>(
    `/tasks/${encodeURIComponent(taskId)}/delivery`,
    'POST',
    {},
  );
}

// Export for testing if needed
export { resetMock, MOCK_MODE };
