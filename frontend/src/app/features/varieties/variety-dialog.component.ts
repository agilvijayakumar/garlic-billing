import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { VarietyApi } from '../../core/api/api.service';
import { Variety } from '../../core/models/models';

@Component({
  selector: 'app-variety-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCheckboxModule],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit' : 'New' }} Variety</h2>
    <mat-dialog-content>
      <form [formGroup]="form" style="display:flex;flex-direction:column;gap:8px;padding-top:8px;">
        <mat-form-field>
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" autofocus>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Default GST %</mat-label>
          <input matInput type="number" step="0.01" formControlName="defaultGstRate">
        </mat-form-field>
        <mat-checkbox formControlName="active">Active</mat-checkbox>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="ref.close()">Cancel</button>
      <button mat-flat-button color="primary" (click)="save()" [disabled]="form.invalid">Save</button>
    </mat-dialog-actions>
  `,
})
export class VarietyDialogComponent {
  private fb = inject(FormBuilder);
  private api = inject(VarietyApi);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    defaultGstRate: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    active: [true],
  });

  constructor(
    public ref: MatDialogRef<VarietyDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Variety | null,
  ) {
    if (data) this.form.patchValue(data);
  }

  save() {
    if (this.form.invalid) return;
    const val = this.form.getRawValue();
    const req = this.data ? this.api.update(this.data.id, val) : this.api.create(val);
    req.subscribe(v => this.ref.close(v));
  }
}
