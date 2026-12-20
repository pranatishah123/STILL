export interface ApiSuccess<T> { success: true; data: T; requestId?: string }
export interface ApiFailure { success: false; error: string; message?: string; requestId?: string }
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
export interface AuthenticatedRequest {
  user?: { id: string };
  requestId?: string;
}
