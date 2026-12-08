import {
  authorizeRequest,
  getCodingTask,
  toErrorResponse,
  toPublicTask,
} from '@/api/coderabbit-server.mjs';

export async function GET(
  request: Request,
  { taskId }: { taskId: string },
) {
  try {
    await authorizeRequest(request);
    const task = await getCodingTask(taskId);
    return Response.json({ task: toPublicTask(task) });
  } catch (error) {
    return toErrorResponse(error);
  }
}
