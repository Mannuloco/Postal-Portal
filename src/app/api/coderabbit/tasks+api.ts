import {
  authorizeRequest,
  createCodingTask,
  toErrorResponse,
  toPublicTask,
} from '@/api/coderabbit-server.mjs';

export async function POST(request: Request) {
  try {
    await authorizeRequest(request);
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: { code: 'invalid_json', message: 'El cuerpo de la solicitud no es JSON válido.' } },
        { status: 400 },
      );
    }

    if (!body || typeof body !== 'object' || !('instructions' in body)) {
      return Response.json(
        { error: { code: 'invalid_request', message: 'Falta la instrucción para el agente.' } },
        { status: 400 },
      );
    }

    const instructions = (body as { instructions?: unknown }).instructions;
    const clientRequestId = (body as { clientRequestId?: unknown }).clientRequestId;
    if (typeof instructions !== 'string' || typeof clientRequestId !== 'string') {
      return Response.json(
        { error: { code: 'invalid_request', message: 'La instrucción y su identificador son obligatorios.' } },
        { status: 400 },
      );
    }

    const result = await createCodingTask({ instructions, clientRequestId });
    return Response.json(
      { task: toPublicTask(result.task), created: result.created ?? true },
      { status: 202 },
    );
  } catch (error) {
    return toErrorResponse(error);
  }
}
