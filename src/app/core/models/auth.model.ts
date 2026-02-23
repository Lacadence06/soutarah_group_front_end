/**
 * Authentication Models
 * Modèles pour le système d'authentification JWT
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  permissions: Permission[];
}

export type UserRole = 'admin' | 'manager' | 'operator';

export type Permission =
  | 'vehicles.read'
  | 'vehicles.write'
  | 'reservations.read'
  | 'reservations.write'
  | 'reservations.approve'
  | 'analytics.read';

/**
 * Token storage interface
 */
export interface TokenStorage {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}
