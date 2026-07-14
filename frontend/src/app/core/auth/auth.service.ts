import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthUser } from '../models/models';

const STORAGE_KEY = 'garlic.auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<AuthUser | null>(this.readStorage());
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => !!this._user());
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string, password: string): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${environment.apiBase}/auth/login`, { username, password })
      .pipe(tap(u => this.setUser(u)));
  }

  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${environment.apiBase}/auth/change-password`, { currentPassword, newPassword })
      .pipe(tap(() => {
        const u = this._user();
        if (u) this.setUser({ ...u, mustChangePassword: false });
      }));
  }

  logout(): void {
    this._user.set(null);
    localStorage.removeItem(STORAGE_KEY);
    this.router.navigate(['/login']);
  }

  token(): string | null {
    return this._user()?.token ?? null;
  }

  private setUser(u: AuthUser) {
    this._user.set(u);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  }

  private readStorage(): AuthUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) as AuthUser : null;
    } catch {
      return null;
    }
  }
}
