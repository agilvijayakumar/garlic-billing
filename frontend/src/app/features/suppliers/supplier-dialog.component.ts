import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { SupplierApi } from '../../core/api/api.service';
import { Supplier } from '../../core/models/models';

@Component({
  selector: 'app-supplier-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit' : 'New' }} Supplier</h2>
    <mat-dialog-content>
      <form [formGroup]="form" style="display:flex;flex-direction:column;gap:8px;padding-top:8px;">
        <mat-form-field><mat-label>Name</mat-label><input matInput formControlName="name" autofocus></mat-form-field>
        <mat-form-field><mat-label>Phone</mat-label><input matInput formControlName="phone"></mat-form-field>
        <mat-form-field><mat-label>GSTIN</mat-label><input matInput formControlName="gstin"></mat-form-field>
        <mat-form-field><mat-label>Address</mat-label><textarea matInput formControlName="address" rows="2"></textarea></mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="ref.close()">Cancel</button>
      <button mat-flat-button color="primary" (click)="save()" [disabled]="form.invalid">Save</button>
    </mat-dialog-actions>
  `,
})
export class SupplierDialogComponent {
  private fb = inject(FormBuilder);
  private api = inject(SupplierApi);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    phone: [''],
    gstin: [''],
    address: [''],
  });

  constructor(public ref: MatDialogRef<SupplierDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: Supplier | null) {
    if (data) this.form.patchValue(data);
  }

  save() {
    if (this.form.invalid) return;
    const val = this.form.getRawValue();
    const req = this.data ? this.api.update(this.data.id, val) : this.api.create(val);
    req.subscribe(v => this.ref.close(v));
  }
}
