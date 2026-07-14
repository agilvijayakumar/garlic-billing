import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BillApi } from '../../core/api/api.service';
import { Bill } from '../../core/models/models';
import { MoneyPipe, QtyPipe } from '../../shared/money.pipe';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-bill-view',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule,
            MatTableModule, MatDialogModule, MatFormFieldModule, MatInputModule, MoneyPipe, QtyPipe],
  template: `
  <div class="page" *ngIf="bill() as b">
    <div class="page-header">
      <h1>Bill {{ b.billNumber }}</h1>
      <div class="row" style="gap:8px;">
        <button mat-stroked-button routerLink="/billing"><mat-icon>arrow_back</mat-icon> Back</button>
        <button mat-flat-button color="primary" (click)="print()"><mat-icon>print</mat-icon> Print PDF</button>
        <button *ngIf="auth.isAdmin() && b.status === 'ACTIVE'" mat-flat-button color="warn" (click)="voidBill()">
          <mat-icon>block</mat-icon> Void
        </button>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <h3 style="margin-top:0">Bill Info</h3>
        <div><b>Date:</b> {{ b.billDate }}</div>
        <div><b>Payment Mode:</b> {{ b.paymentMode }}</div>
        <div><b>Status:</b> <span [class]="b.status === 'ACTIVE' ? 'chip-ok' : 'chip-danger'">{{ b.status }}</span></div>
        <div *ngIf="b.createdBy"><b>Cashier:</b> {{ b.createdBy }}</div>
      </div>
      <div class="card">
        <h3 style="margin-top:0">Customer</h3>
        <div><b>{{ b.customerName }}</b></div>
        <div *ngIf="b.customerPhone">Phone: {{ b.customerPhone }}</div>
        <div *ngIf="b.customerGstin">GSTIN: {{ b.customerGstin }}</div>
        <div *ngIf="b.customerAddress" class="text-muted">{{ b.customerAddress }}</div>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-top:0">Items</h3>
      <table mat-table [dataSource]="b.items" class="data-table">
        <ng-container matColumnDef="variety"><th mat-header-cell *matHeaderCellDef>Variety</th>
          <td mat-cell *matCellDef="let i">{{ i.varietyName }}</td></ng-container>
        <ng-container matColumnDef="qty"><th mat-header-cell *matHeaderCellDef class="text-right">Quantity</th>
          <td mat-cell *matCellDef="let i" class="text-right text-mono">{{ i.quantityKg | qty }}</td></ng-container>
        <ng-container matColumnDef="rate"><th mat-header-cell *matHeaderCellDef class="text-right">Rate/kg</th>
          <td mat-cell *matCellDef="let i" class="text-right text-mono">{{ i.pricePerKg | money }}</td></ng-container>
        <ng-container matColumnDef="gst"><th mat-header-cell *matHeaderCellDef class="text-right">GST %</th>
          <td mat-cell *matCellDef="let i" class="text-right text-mono">{{ i.gstRate }}</td></ng-container>
        <ng-container matColumnDef="total"><th mat-header-cell *matHeaderCellDef class="text-right">Line Total</th>
          <td mat-cell *matCellDef="let i" class="text-right text-mono">{{ i.lineTotal | money }}</td></ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let r; columns: cols"></tr>
      </table>

      <div class="totals">
        <div class="row"><span class="spacer"></span><span>Subtotal</span><span class="amt text-mono">{{ b.subtotal | money }}</span></div>
        <div class="row"><span class="spacer"></span><span>GST</span><span class="amt text-mono">{{ b.gstAmount | money }}</span></div>
        <div class="row" style="font-size:18px;font-weight:500;">
          <span class="spacer"></span><span>Total</span><span class="amt text-mono">{{ b.total | money }}</span>
        </div>
        <div class="row" *ngIf="b.balance > 0"><span class="spacer"></span><span>Paid</span><span class="amt text-mono">{{ b.paidAmount | money }}</span></div>
        <div class="row chip-danger" *ngIf="b.balance > 0" style="padding:6px;">
          <span class="spacer"></span><span>Balance</span><span class="amt text-mono">{{ b.balance | money }}</span>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .totals { margin-top: 12px; }
    .totals .amt { min-width: 120px; text-align: right; }
  `],
})
export class BillViewComponent {
  private api = inject(BillApi);
  private snack = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  auth = inject(AuthService);

  @Input() id!: string;
  bill = signal<Bill | null>(null);
  cols = ['variety', 'qty', 'rate', 'gst', 'total'];

  ngOnInit() { this.load(); }
  load() { this.api.get(+this.id).subscribe(b => this.bill.set(b)); }

  print() {
    const token = this.auth.token();
    const b = this.bill();
    if (token && b) this.api.openPdf(b.id, token);
  }

  voidBill() {
    const b = this.bill(); if (!b) return;
    this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Void bill', message: `Void bill ${b.billNumber}? This cannot be undone.`, danger: true, confirmText: 'Void' },
    }).afterClosed().subscribe(ok => {
      if (ok) this.api.voidBill(b.id, 'Voided from bill view').subscribe(() => {
        this.snack.open('Bill voided', 'OK', { duration: 3000 });
        this.load();
      });
    });
  }
}
