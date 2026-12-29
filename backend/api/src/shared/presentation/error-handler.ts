import type { FastifyInstance } from "fastify";
import { ZodError } from "zod";
import { AppError } from "../domain/app-error.js";

export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: { code: "VALIDATION_ERROR", message: "請求參數格式不正確。" }
      });
    }

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: { code: error.code, message: error.message }
      });
    }

    requestSafeLog(app, error);
    return reply.status(500).send({
      error: { code: "INTERNAL_ERROR", message: "系統發生錯誤，請稍後再試。" }
    });
  });
}

function requestSafeLog(app: FastifyInstance, error: Error): void {
  app.log.error({ err: error }, "Unhandled request error");
}
