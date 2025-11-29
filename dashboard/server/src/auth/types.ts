export interface User {
  id: string;
  email: string;
  username: string;
  provider: string;
  isEmailVerified: boolean;
  createdAt: Date;
}

export interface AuthenticatedRequest extends Request {
  user: User;
}

export interface JwtPayload {
  sub: string;
  email: string;
  username: string;
  provider: string;
  isEmailVerified: boolean;
}
