import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { UserApi } from '../../core/api/api.service';
import { AppUser, Role } from '../../core/models/models';

@Component({
  selector: 'app-user-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
            MatSelectModule, MatButtonModule, MatCheckboxModule],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit User' : 'New User' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" style="display:flex;flex-direction:column;gap:8px;padding-top:8px;">
        <mat-form-field><mat-label>Name</mat-label><input matInput formControlName="name" autofocus></mat-form-field>
        <mat-form-field *ngIf="!data"><mat-label>Username</mat-label><input matInput formControlName="username"></mat-form-field>
        <mat-form-field *ngIf="!data"><mat-label>Password</mat-label><input matInput type="password" formControlName="password"></mat-form-field>
        <mat-form-field><mat-label>Role</mat-label>
          <mat-select formControlName="role">
            <mat-option value="ADMIN">Admin</mat-option>
            <mat-option value="STAFF">Staff</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-checkbox *ngIf="data" formControlName="active">Active</mat-checkbox>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="ref.close()">Cancel</button>
      <button mat-flat-button color="primary" (click)="save()" [disabled]="form.invalid">Save</button>
    </mat-dialog-actions>
  `,
})
export class UserDialogComponent {
  private fb = inject(FormBuilder);
  private api = inject(UserApi);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    username: ['', Validators.required],
    password: ['', Validators.minLength(6)],
    role: ['STAFF' as Role, Validators.required],
    active: [true],
  });

  constructor(public ref: MatDialogRef<UserDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: AppUser | null) {
    if (data) {
      this.form.patchValue({ name: data.name, role: data.role, active: data.active });
      this.form.get('username')?.disable();
      this.form.get('password')?.disable();
    }
  }

  save() {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const req = this.data
      ? this.api.update(this.data.id, { name: raw.name, role: raw.role, active: raw.active })
      : this.api.create({ name: raw.name, username: raw.username, password: raw.password, role: raw.role });
    req.subscribe(u => this.ref.close(u));
  }
}
