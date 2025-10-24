import type { User } from "./user";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface AuthResponse {
  data:User;
  message: string;
  success: boolean;
}

export interface OtpResponse {
  sessionId: string;
  expiresIn: number;
}
