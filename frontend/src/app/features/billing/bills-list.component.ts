import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { BillApi } from '../../core/api/api.service';
import { Bill, PaymentMode } from '../../core/models/models';
import { MoneyPipe } from '../../shared/money.pipe';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-bills-list',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    CommonModule, FormsModule, RouterLink,
    MatTableModule, MatPaginatorModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatDatepickerModule, MoneyPipe,
  ],
  template: `
  <div class="page">
    <div class="page-header">
      <h1>Bills</h1>
      <button mat-flat-button color="primary" routerLink="/billing/new"><mat-icon>add</mat-icon> New Bill</button>
    </div>

    <div class="card">
      <div class="row">
        <mat-form-field style="width:160px;">
          <mat-label>From</mat-label>
          <input matInput [matDatepicker]="d1" [(ngModel)]="from">
          <mat-datepicker-toggle matIconSuffix [for]="d1"></mat-datepicker-toggle>
          <mat-datepicker #d1></mat-datepicker>
        </mat-form-field>
        <mat-form-field style="width:160px;">
          <mat-label>To</mat-label>
          <input matInput [matDatepicker]="d2" [(ngModel)]="to">
          <mat-datepicker-toggle matIconSuffix [for]="d2"></mat-datepicker-toggle>
          <mat-datepicker #d2></mat-datepicker>
        </mat-form-field>
        <mat-form-field style="width:160px;">
          <mat-label>Mode</mat-label>
          <mat-select [(ngModel)]="mode">
            <mat-option [value]="null">All</mat-option>
            <mat-option value="CASH">Cash</mat-option>
            <mat-option value="ONLINE">Online</mat-option>
            <mat-option value="SPLIT">Split</mat-option>
            <mat-option value="CREDIT">Credit</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field style="flex:1;max-width:320px;">
          <mat-label>Search (bill # or customer)</mat-label>
          <input matInput [(ngModel)]="q">
        </mat-form-field>
        <button mat-flat-button color="primary" (click)="load()">Search</button>
      </div>

      <table mat-table [dataSource]="items()" class="data-table">
        <ng-container matColumnDef="billNumber"><th mat-header-cell *matHeaderCellDef>Bill #</th>
          <td mat-cell *matCellDef="let b"><a [routerLink]="['/billing', b.id]">{{ b.billNumber }}</a></td></ng-container>
        <ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef>Date</th>
          <td mat-cell *matCellDef="let b">{{ b.billDate }}</td></ng-container>
        <ng-container matColumnDef="customer"><th mat-header-cell *matHeaderCellDef>Customer</th>
          <td mat-cell *matCellDef="let b">{{ b.customerName }}</td></ng-container>
        <ng-container matColumnDef="mode"><th mat-header-cell *matHeaderCellDef>Mode</th>
          <td mat-cell *matCellDef="let b">{{ b.paymentMode }}</td></ng-container>
        <ng-container matColumnDef="total"><th mat-header-cell *matHeaderCellDef class="text-right">Total</th>
          <td mat-cell *matCellDef="let b" class="text-right text-mono">{{ b.total | money }}</td></ng-container>
        <ng-container matColumnDef="balance"><th mat-header-cell *matHeaderCellDef class="text-right">Balance</th>
          <td mat-cell *matCellDef="let b" class="text-right text-mono">
            <span [class.chip-danger]="b.balance > 0">{{ b.balance | money }}</span>
          </td></ng-container>
        <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let b">
            <span [class]="b.status === 'ACTIVE' ? 'chip-ok' : 'chip-danger'">{{ b.status }}</span>
          </td></ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef class="text-right"></th>
          <td mat-cell *matCellDef="let b" class="text-right">
            <button mat-icon-button (click)="print(b)" title="Print"><mat-icon>print</mat-icon></button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let r; columns: columns"></tr>
      </table>

      <mat-paginator [length]="total()" [pageSize]="pageSize" [pageSizeOptions]="[10,25,50,100]"
                     [pageIndex]="pageIndex" (page)="onPage($event)"></mat-paginator>
    </div>
  </div>
  `,
})
export class BillsListComponent {
  private api = inject(BillApi);
  private auth = inject(AuthService);

  items = signal<Bill[]>([]);
  total = signal(0);
  pageIndex = 0;
  pageSize = 25;

  from: Date | null = null;
  to: Date | null = null;
  mode: PaymentMode | null = null;
  q = '';

  columns = ['billNumber', 'date', 'customer', 'mode', 'total', 'balance', 'status', 'actions'];

  ngOnInit() { this.load(); }

  load() {
    this.api.search({
      from: this.from ? this.iso(this.from) : undefined,
      to: this.to ? this.iso(this.to) : undefined,
      mode: this.mode ?? undefined,
      q: this.q || undefined,
      page: this.pageIndex,
      size: this.pageSize,
    }).subscribe(p => {
      this.items.set(p.content);
      this.total.set(p.totalElements);
    });
  }

  onPage(e: PageEvent) {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.load();
  }

  print(b: Bill) {
    const token = this.auth.token();
    if (token) this.api.openPdf(b.id, token);
  }

  private iso(d: Date) { return d.toISOString().substring(0, 10); }
}
