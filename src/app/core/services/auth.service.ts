/**
 * Authentication Service
 * Gestion de l'authentification JWT avec refresh mechanism
 */
import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { Router } from '@angular/router';
import {
  LoginCredentials,
  AuthResponse,
  User,
  TokenStorage,
} from '../models/auth.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  // Signals pour la gestion d'état réactive
  private readonly _currentUser = signal<User | null>(null);
  private readonly _isAuthenticated = signal<boolean>(false);
  private readonly _isLoading = signal<boolean>(false);

  // Exposés en lecture seule
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  // Subject pour les observables (compatibilité)
  private readonly authState$ = new BehaviorSubject<User | null>(null);

  constructor() {
    this.initializeAuth();
  }

  /**
   * Initialise l'état d'authentification depuis le localStorage
   */
  private initializeAuth(): void {
    const tokens = this.getStoredTokens();
    if (tokens && this.isTokenValid(tokens.expiresAt)) {
      const user = this.getStoredUser();
      if (user) {
        this._currentUser.set(user);
        this._isAuthenticated.set(true);
        this.authState$.next(user);
      } else {
        this.clearAuth();
      }
    } else {
      this.clearAuth();
    }
  }

  /**
   * Connexion de l'utilisateur
   */
  login(credentials: LoginCredentials): Observable<User> {
    this._isLoading.set(true);

    // TODO: Remplacer par l'appel API réel en production
    // Pour le moment, utilisation de données mock
    if (credentials.email === 'admin@soutarahgroup.com' && credentials.password === 'admin123') {
      const mockResponse: AuthResponse = {
        accessToken: 'mock-access-token-' + Date.now(),
        refreshToken: 'mock-refresh-token-' + Date.now(),
        expiresIn: 3600,
        user: {
          id: '1',
          email: 'admin@soutarahgroup.com',
          name: 'Administrateur',
          role: 'admin',
          permissions: [
            'vehicles.read',
            'vehicles.write',
            'reservations.read',
            'reservations.write',
            'reservations.approve',
            'analytics.read',
          ],
        },
      };

      return new Observable((observer) => {
        setTimeout(() => {
          this.handleAuthResponse(mockResponse);
          this._isLoading.set(false);
          observer.next(mockResponse.user);
          observer.complete();
        }, 500);
      });
    }

    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
      tap((response) => {
        this.handleAuthResponse(response);
        this._isLoading.set(false);
      }),
      map((response) => response.user),
      catchError((error) => {
        this._isLoading.set(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Déconnexion de l'utilisateur
   * Nettoie complètement la session (localStorage + sessionStorage) et redirige vers la page principale
   */
  logout(): void {
    this.clearAuth();
    this.router.navigate(['/'], { replaceUrl: true });
  }

  /**
   * Rafraîchit le token d'accès
   */
  refreshToken(): Observable<string> {
    const tokens = this.getStoredTokens();
    if (!tokens?.refreshToken) {
      this.logout();
      return throwError(() => new Error('No refresh token available'));
    }

    return this.http
      .post<{ accessToken: string; expiresIn: number }>(
        `${environment.apiUrl}/auth/refresh`,
        { refreshToken: tokens.refreshToken }
      )
      .pipe(
        tap((response) => {
          this.updateAccessToken(response.accessToken, response.expiresIn);
        }),
        map((response) => response.accessToken),
        catchError((error) => {
          this.logout();
          return throwError(() => error);
        })
      );
  }

  /**
   * Vérifie si l'utilisateur est authentifié
   */
  checkAuth(): boolean {
    const tokens = this.getStoredTokens();
    if (!tokens || !this.isTokenValid(tokens.expiresAt)) {
      if (tokens?.refreshToken) {
        // Tentative de refresh automatique
        this.refreshToken().subscribe({
          error: () => this.logout(),
        });
        return true; // Temporairement authentifié pendant le refresh
      }
      this.logout();
      return false;
    }
    return true;
  }

  /**
   * Obtient le token d'accès actuel
   */
  getAccessToken(): string | null {
    const tokens = this.getStoredTokens();
    return tokens?.accessToken ?? null;
  }

  /**
   * Vérifie si l'utilisateur a une permission spécifique
   */
  hasPermission(permission: string): boolean {
    const user = this._currentUser();
    return user?.permissions.includes(permission as any) ?? false;
  }

  /**
   * Obtient l'observable de l'état d'authentification
   */
  getAuthState(): Observable<User | null> {
    return this.authState$.asObservable();
  }

  /**
   * Traite la réponse d'authentification
   */
  private handleAuthResponse(response: AuthResponse): void {
    const expiresAt = Date.now() + response.expiresIn * 1000;

    // Stockage des tokens
    const tokenStorage: TokenStorage = {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      expiresAt,
    };
    localStorage.setItem('auth_tokens', JSON.stringify(tokenStorage));
    localStorage.setItem('auth_user', JSON.stringify(response.user));

    // Mise à jour de l'état
    this._currentUser.set(response.user);
    this._isAuthenticated.set(true);
    this.authState$.next(response.user);
  }

  /**
   * Met à jour le token d'accès
   */
  private updateAccessToken(accessToken: string, expiresIn: number): void {
    const tokens = this.getStoredTokens();
    if (tokens) {
      tokens.accessToken = accessToken;
      tokens.expiresAt = Date.now() + expiresIn * 1000;
      localStorage.setItem('auth_tokens', JSON.stringify(tokens));
    }
  }

  /**
   * Récupère les tokens stockés
   */
  private getStoredTokens(): TokenStorage | null {
    const stored = localStorage.getItem('auth_tokens');
    return stored ? JSON.parse(stored) : null;
  }

  /**
   * Récupère l'utilisateur stocké
   */
  private getStoredUser(): User | null {
    const stored = localStorage.getItem('auth_user');
    return stored ? JSON.parse(stored) : null;
  }

  /**
   * Vérifie si le token est valide
   */
  private isTokenValid(expiresAt: number): boolean {
    return Date.now() < expiresAt - 60000; // 1 minute de marge
  }

  /**
   * Nettoie toutes les données d'authentification
   * Supprime localStorage et sessionStorage pour une déconnexion complète
   */
  private clearAuth(): void {
    localStorage.removeItem('auth_tokens');
    localStorage.removeItem('auth_user');
    sessionStorage.removeItem('auth_tokens');
    sessionStorage.removeItem('auth_user');
    this._currentUser.set(null);
    this._isAuthenticated.set(false);
    this.authState$.next(null);
  }
}
