import {
  authorizeRequest,
  deliverCodingTask,
  toErrorResponse,
  toPublicTask,
} from '@/api/coderabbit-server.mjs';

export async function POST(
  request: Request,
  { taskId }: { taskId: string },
) {
  try {
    await authorizeRequest(request);
    const result = await deliverCodingTask(taskId);
    return Response.json({ task: toPublicTask(result.task) });
  } catch (error) {
    return toErrorResponse(error);
  }
}
