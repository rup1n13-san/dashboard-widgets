export interface User {
  id: string;
  email: string;
  username: string;
  provider?: string;
  providerId?: string;
  isEmailVerified: boolean;
}
