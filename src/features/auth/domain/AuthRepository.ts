export interface SignInCredentials {
  email: string;
  password: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
}

export interface AuthRepository {
  signIn(credentials: SignInCredentials): Promise<AuthenticatedUser>;
  signOut(): Promise<void>;
}
