export type AgentEnvironment = Record<string, string | undefined>;

export class AgentError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string);
}

export type CodeRabbitTask = {
  task_id?: string;
  status?: string;
  turn_status?: string;
  pull_request_url?: string;
  plan_version?: number | null;
  [key: string]: unknown;
};

export function authorizeRequest(
  request: Request,
  env?: AgentEnvironment,
): Promise<{ subject: string | null }>;
export function getCodeRabbitConfig(env?: AgentEnvironment): {
  apiKey: string;
  repositoryId: string;
  branch: string;
  apiHost: string;
  orgId: string | undefined;
  orgName: string | undefined;
};
export function createCodingTask(
  input: { instructions: string; clientRequestId: string },
  env?: AgentEnvironment,
  fetchImpl?: typeof fetch,
): Promise<{ task: CodeRabbitTask; created?: boolean }>;
export function getCodingTask(
  taskId: string,
  env?: AgentEnvironment,
  fetchImpl?: typeof fetch,
): Promise<CodeRabbitTask>;
export function deliverCodingTask(
  taskId: string,
  env?: AgentEnvironment,
  fetchImpl?: typeof fetch,
): Promise<{ task: CodeRabbitTask }>;
export function toPublicTask(task: CodeRabbitTask): CodeRabbitTask;
export function toErrorResponse(error: unknown): Response;
