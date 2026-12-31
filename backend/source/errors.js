/** An error whose code reaches the browser, which translates it. */
export class RequestError extends Error {
  constructor(statusCode, code) {
    super(code);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function rejectUnknownRoute() {
  throw new RequestError(404, "notFound");
}

export function sendError(error, request, reply) {
  if (error instanceof RequestError) return reply.code(error.statusCode).send({ code: error.code });
  // Fastify rejects by itself the requests that do not follow the schema of their route.
  if (error.statusCode < 500) return reply.code(error.statusCode).send({ code: "badRequest" });
  request.log.error(error);
  return reply.code(500).send({ code: "serverError" });
}
