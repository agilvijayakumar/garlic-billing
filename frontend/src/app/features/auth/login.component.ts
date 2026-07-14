import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
  <div class="login-page">
    <mat-card class="login-card">
      <div class="brand">
        <mat-icon>local_florist</mat-icon>
        <h1>Garlic Billing</h1>
      </div>
      <p class="tagline">Wholesale billing & inventory</p>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <mat-form-field>
          <mat-label>Username</mat-label>
          <input matInput formControlName="username" autocomplete="username" autofocus>
        </mat-form-field>

        <mat-form-field>
          <mat-label>Password</mat-label>
          <input matInput type="password" formControlName="password" autocomplete="current-password">
        </mat-form-field>

        <button mat-flat-button color="primary" type="submit" [disabled]="loading() || form.invalid">
          <mat-icon *ngIf="!loading()">login</mat-icon>
          <mat-spinner *ngIf="loading()" diameter="18"></mat-spinner>
          Log in
        </button>
      </form>

      <p class="hint">Default: <b>admin</b> / <b>admin123</b> (you'll be asked to change on first login)</p>
    </mat-card>
  </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: linear-gradient(135deg, #1e3a8a, #0f766e);
      padding: 24px;
    }
    .login-card {
      width: 100%; max-width: 400px; padding: 32px;
    }
    .brand {
      display: flex; align-items: center; gap: 12px; margin-bottom: 4px;
      mat-icon { color: #059669; font-size: 32px; height: 32px; width: 32px; }
      h1 { margin: 0; font-size: 24px; font-weight: 500; }
    }
    .tagline { color: #6b7280; margin: 0 0 24px; }
    form { display: flex; flex-direction: column; gap: 8px; }
    button[mat-flat-button] { height: 44px; font-size: 15px; }
    .hint { margin-top: 20px; font-size: 12px; color: #9ca3af; text-align: center; }
  `],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.auth.login(this.form.value.username!, this.form.value.password!).subscribe({
      next: u => {
        this.loading.set(false);
        this.router.navigate([u.mustChangePassword ? '/change-password' : '/dashboard']);
      },
      error: () => this.loading.set(false),
    });
  }
}
