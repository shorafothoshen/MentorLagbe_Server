import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";

import type { UserRole } from "../types/databseCollectionsTypes.ts";

declare global {
  namespace Express {
    interface Request {
      user?: { email: string; name: string; role: UserRole }; 
    }
  }
}

export const verifyToken = async (req: Request,res: Response,next: NextFunction,): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).send({ msg: "Unauthorized!" });
    return;
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    res.status(401).send({ msg: "Unauthorized!" });
    return;
  }

  const JWKS = createRemoteJWKSet(
    new URL(`${process.env.CLIENT_URL}/api/auth/jwks`),
  )

  try { 
    const { payload } = await jwtVerify(token, JWKS);
    const email = payload.email;
    const name = payload.name;
    const role = payload.role;                                 
    req.user = { email: email as string, name: name as string, role: role as UserRole };
    next();
  } catch (error) {
    console.error("Token verification failed:", error);
    res.status(500).send({ msg: "Server Error!" });
  }
};