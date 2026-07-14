import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SettingsApi } from '../../core/api/api.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
  <div class="page">
    <div class="page-header"><h1>Shop Settings</h1></div>

    <div class="card" style="max-width:640px;">
      <form [formGroup]="form" (ngSubmit)="save()" style="display:flex;flex-direction:column;gap:8px;">
        <mat-form-field>
          <mat-label>Shop Name</mat-label>
          <input matInput formControlName="shopName">
        </mat-form-field>
        <mat-form-field>
          <mat-label>Address</mat-label>
          <textarea matInput rows="2" formControlName="address"></textarea>
        </mat-form-field>
        <div class="row">
          <mat-form-field style="flex:1;"><mat-label>Phone</mat-label><input matInput formControlName="phone"></mat-form-field>
          <mat-form-field style="flex:1;"><mat-label>GSTIN</mat-label><input matInput formControlName="gstin"></mat-form-field>
        </div>
        <div class="row">
          <mat-form-field style="flex:1;">
            <mat-label>Default GST %</mat-label>
            <input matInput type="number" step="0.01" formControlName="defaultGstRate">
          </mat-form-field>
          <mat-form-field style="flex:1;">
            <mat-label>Bill Number Prefix</mat-label>
            <input matInput formControlName="billNumberPrefix">
          </mat-form-field>
          <mat-form-field style="width:120px;">
            <mat-label>State Code</mat-label>
            <input matInput formControlName="stateCode">
          </mat-form-field>
        </div>

        <div class="row">
          <span class="spacer"></span>
          <button *ngIf="auth.isAdmin()" mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
            <mat-icon>save</mat-icon> Save
          </button>
          <span *ngIf="!auth.isAdmin()" class="text-muted">Only admins can edit settings.</span>
        </div>
      </form>
    </div>
  </div>
  `,
})
export class SettingsComponent {
  private fb = inject(FormBuilder);
  private api = inject(SettingsApi);
  private snack = inject(MatSnackBar);
  auth = inject(AuthService);

  form = this.fb.nonNullable.group({
    shopName: ['', Validators.required],
    address: [''],
    phone: [''],
    gstin: [''],
    defaultGstRate: [0, [Validators.required, Validators.min(0)]],
    billNumberPrefix: [''],
    stateCode: [''],
  });

  ngOnInit() {
    this.api.get().subscribe(s => this.form.patchValue(s as any));
    if (!this.auth.isAdmin()) this.form.disable();
  }

  save() {
    if (this.form.invalid) return;
    this.api.update(this.form.getRawValue() as any).subscribe(() => this.snack.open('Settings saved', 'OK', { duration: 3000 }));
  }
}
