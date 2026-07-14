import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
  <div class="page">
    <mat-card class="card" style="max-width: 480px; margin: 40px auto;">
      <h1 style="margin-top:0">Change Password</h1>
      <form [formGroup]="form" (ngSubmit)="submit()" style="display:flex;flex-direction:column;gap:8px;">
        <mat-form-field>
          <mat-label>Current Password</mat-label>
          <input matInput type="password" formControlName="currentPassword">
        </mat-form-field>
        <mat-form-field>
          <mat-label>New Password (min 6 chars)</mat-label>
          <input matInput type="password" formControlName="newPassword">
        </mat-form-field>
        <mat-form-field>
          <mat-label>Confirm New Password</mat-label>
          <input matInput type="password" formControlName="confirm">
        </mat-form-field>
        <div class="row">
          <button mat-button type="button" (click)="cancel()">Cancel</button>
          <span class="spacer"></span>
          <button mat-flat-button color="primary" type="submit" [disabled]="loading() || form.invalid">
            Save
          </button>
        </div>
      </form>
    </mat-card>
  </div>
  `,
})
export class ChangePasswordComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  loading = signal(false);
  form = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirm: ['', Validators.required],
  });

  submit() {
    if (this.form.value.newPassword !== this.form.value.confirm) {
      this.snack.open('New password and confirmation do not match', 'OK', { duration: 4000 });
      return;
    }
    this.loading.set(true);
    this.auth.changePassword(this.form.value.currentPassword!, this.form.value.newPassword!).subscribe({
      next: () => {
        this.loading.set(false);
        this.snack.open('Password changed', 'OK', { duration: 3000 });
        this.router.navigate(['/dashboard']);
      },
      error: () => this.loading.set(false),
    });
  }

  cancel() { this.router.navigate(['/dashboard']); }
}
