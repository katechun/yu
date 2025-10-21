export interface User {
  id: string;
  phone: string;
  name?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
