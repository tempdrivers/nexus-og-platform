import * as jwt from "jsonwebtoken";
import * as bcrypt from "bcryptjs";

export interface JwtPayload { sub: string; role: "USER" | "ADMIN"; email: string; displayName: string; }

export function signToken(payload: JwtPayload) {
  const secret = process.env.JWT_SECRET || "dev-insecure-change-me";
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

export function verifyToken(token: string): JwtPayload {
  const secret = process.env.JWT_SECRET || "dev-insecure-change-me";
  return jwt.verify(token, secret) as JwtPayload;
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}
export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
