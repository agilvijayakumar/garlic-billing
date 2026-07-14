import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SupplierApi } from '../../core/api/api.service';
import { Supplier } from '../../core/models/models';
import { SupplierDialogComponent } from './supplier-dialog.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatDialogModule],
  template: `
  <div class="page">
    <div class="page-header">
      <h1>Suppliers</h1>
      <button mat-flat-button color="primary" (click)="openDialog()"><mat-icon>add</mat-icon> New Supplier</button>
    </div>
    <div class="card">
      <mat-form-field style="width:320px;">
        <mat-label>Search</mat-label>
        <input matInput [(ngModel)]="query" (input)="load()">
      </mat-form-field>

      <table mat-table [dataSource]="items()" class="data-table">
        <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let s">{{ s.name }}</td></ng-container>
        <ng-container matColumnDef="phone"><th mat-header-cell *matHeaderCellDef>Phone</th>
          <td mat-cell *matCellDef="let s">{{ s.phone || '-' }}</td></ng-container>
        <ng-container matColumnDef="gstin"><th mat-header-cell *matHeaderCellDef>GSTIN</th>
          <td mat-cell *matCellDef="let s">{{ s.gstin || '-' }}</td></ng-container>
        <ng-container matColumnDef="address"><th mat-header-cell *matHeaderCellDef>Address</th>
          <td mat-cell *matCellDef="let s">{{ s.address || '-' }}</td></ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef class="text-right"></th>
          <td mat-cell *matCellDef="let s" class="text-right">
            <button mat-icon-button (click)="openDialog(s)"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button (click)="delete(s)"><mat-icon>delete</mat-icon></button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let r; columns: columns"></tr>
      </table>
    </div>
  </div>
  `,
})
export class SuppliersComponent {
  private api = inject(SupplierApi);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  items = signal<Supplier[]>([]);
  query = '';
  columns = ['name', 'phone', 'gstin', 'address', 'actions'];

  ngOnInit() { this.load(); }
  load() { this.api.list(this.query || undefined).subscribe(v => this.items.set(v)); }

  openDialog(s?: Supplier) {
    this.dialog.open(SupplierDialogComponent, { data: s, width: '480px' })
      .afterClosed().subscribe(r => { if (r) this.load(); });
  }

  delete(s: Supplier) {
    this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete supplier', message: `Delete "${s.name}"?`, danger: true, confirmText: 'Delete' },
    }).afterClosed().subscribe(ok => {
      if (ok) this.api.delete(s.id).subscribe(() => {
        this.snack.open('Supplier deleted', 'OK', { duration: 3000 });
        this.load();
      });
    });
  }
}
