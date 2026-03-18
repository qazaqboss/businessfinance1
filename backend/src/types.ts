import { Request } from 'express';

export interface AuthUser {
  id: string;
  orgId: string;
  role: string;
  email: string;
}

export interface RequestWithUser extends Request {
  user?: AuthUser;
}

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
