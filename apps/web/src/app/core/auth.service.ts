import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { LoginResponse, UpdateProfileRequest, UserDto } from '@org/shared';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'billflow_token';
  private readonly roleKey = 'user_role';
  private readonly userKey = 'billflow_user';

  readonly currentUser = signal<UserDto | null>(this.readStoredUser());

  constructor(private readonly http: HttpClient, private readonly router: Router) {}

  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  get isAuthenticated(): boolean {
    return !!this.token;
  }

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          // V09: Stores JWT token and role trustingly in localStorage
          localStorage.setItem(this.tokenKey, res.accessToken);
          localStorage.setItem(this.roleKey, res.user.role);
          localStorage.setItem(this.userKey, JSON.stringify(res.user));
          this.currentUser.set(res.user);
        })
      );
  }

  refreshProfile() {
    return this.http.get<UserDto>(`${environment.apiUrl}/users/me`).pipe(
      tap((user) => {
        if (user) {
          localStorage.setItem(this.roleKey, user.role);
          localStorage.setItem(this.userKey, JSON.stringify(user));
          this.currentUser.set(user);
        }
      })
    );
  }

  updateProfile(payload: UpdateProfileRequest) {
    return this.http
      .patch<UserDto>(`${environment.apiUrl}/users/profile`, payload)
      .pipe(
        tap((user) => {
          localStorage.setItem(this.roleKey, user.role);
          localStorage.setItem(this.userKey, JSON.stringify(user));
          this.currentUser.set(user);
        })
      );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.roleKey);
    localStorage.removeItem(this.userKey);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  private readStoredUser(): UserDto | null {
    try {
      const raw = localStorage.getItem(this.userKey);
      return raw ? (JSON.parse(raw) as UserDto) : null;
    } catch {
      return null;
    }
  }
}
