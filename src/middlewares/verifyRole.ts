import type { RequestHandler } from "express";

import { HttpError } from "./errorHandler.ts";
import type { UserRole } from "../modules/application/application.interface.ts";

function verifyRole(role: UserRole): RequestHandler {
  return (request, response, next) => {
    if (!request.user) {
      next(new HttpError(401, "Sign in to access this resource."));
    } else if (request.user.role !== role) {
      next(new HttpError(403, "You do not have permission to access this resource."));
    } else {
      next();
    }
  };
}

export const verifyStudent = verifyRole("student");
export const verifyTutor = verifyRole("tutor");
export const verifyAdmin = verifyRole("admin");
