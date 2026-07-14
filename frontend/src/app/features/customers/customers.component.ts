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
import { CustomerApi } from '../../core/api/api.service';
import { Customer } from '../../core/models/models';
import { CustomerDialogComponent } from './customer-dialog.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatDialogModule, MoneyPipe],
  template: `
  <div class="page">
    <div class="page-header">
      <h1>Customers</h1>
      <button mat-flat-button color="primary" (click)="openDialog()"><mat-icon>add</mat-icon> New Customer</button>
    </div>
    <div class="card">
      <mat-form-field style="width:320px;">
        <mat-label>Search (name or phone)</mat-label>
        <input matInput [(ngModel)]="query" (input)="load()">
      </mat-form-field>

      <table mat-table [dataSource]="items()" class="data-table">
        <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let c">{{ c.name }}</td></ng-container>
        <ng-container matColumnDef="phone"><th mat-header-cell *matHeaderCellDef>Phone</th>
          <td mat-cell *matCellDef="let c">{{ c.phone || '-' }}</td></ng-container>
        <ng-container matColumnDef="gstin"><th mat-header-cell *matHeaderCellDef>GSTIN</th>
          <td mat-cell *matCellDef="let c">{{ c.gstin || '-' }}</td></ng-container>
        <ng-container matColumnDef="credit"><th mat-header-cell *matHeaderCellDef class="text-right">Credit Balance</th>
          <td mat-cell *matCellDef="let c" class="text-right text-mono">
            <span [class.chip-danger]="c.creditBalance > 0">{{ c.creditBalance | money }}</span>
          </td></ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef class="text-right"></th>
          <td mat-cell *matCellDef="let c" class="text-right">
            <button mat-icon-button (click)="openDialog(c)"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button (click)="delete(c)" [disabled]="c.creditBalance > 0"><mat-icon>delete</mat-icon></button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let r; columns: columns"></tr>
      </table>
    </div>
  </div>
  `,
})
export class CustomersComponent {
  private api = inject(CustomerApi);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  items = signal<Customer[]>([]);
  query = '';
  columns = ['name', 'phone', 'gstin', 'credit', 'actions'];

  ngOnInit() { this.load(); }
  load() { this.api.list(this.query || undefined).subscribe(v => this.items.set(v)); }

  openDialog(c?: Customer) {
    this.dialog.open(CustomerDialogComponent, { data: c, width: '480px' })
      .afterClosed().subscribe(r => { if (r) this.load(); });
  }

  delete(c: Customer) {
    this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete customer', message: `Delete "${c.name}"?`, danger: true, confirmText: 'Delete' },
    }).afterClosed().subscribe(ok => {
      if (ok) this.api.delete(c.id).subscribe(() => {
        this.snack.open('Customer deleted', 'OK', { duration: 3000 });
        this.load();
      });
    });
  }
}
