import { ObjectId } from "mongodb";

import { HttpError } from "../middlewares/errorHandler.ts";

export function toObjectId(value: unknown): ObjectId {
  if (typeof value !== "string" || !/^[a-f\d]{24}$/i.test(value)) {
    throw new HttpError(400, "Invalid id.");
  }
  return new ObjectId(value);
}

export function readText(
  value: unknown,
  field: string,
  max: number,
  required = true,
): string {
  const text = typeof value === "string" ? value.trim() : "";
  if (required && !text) {
    throw new HttpError(400, `${field} is required.`);
  }
  if (text.length > max) {
    throw new HttpError(400, `${field} must be at most ${max} characters.`);
  }
  return text;
}

export function readNumber(
  value: unknown,
  field: string,
  min: number,
  max: number,
): number {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    throw new HttpError(400, `${field} must be a number between ${min} and ${max}.`);
  }
  return number;
}