import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { DashboardApi } from '../../core/api/api.service';
import { DashboardSummary } from '../../core/models/models';
import { MoneyPipe, QtyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, MatTableModule, MoneyPipe, QtyPipe],
  template: `
  <div class="page" *ngIf="summary() as s">
    <div class="page-header">
      <h1>Dashboard</h1>
      <button mat-flat-button color="primary" routerLink="/billing/new">
        <mat-icon>add_shopping_cart</mat-icon> New Bill
      </button>
    </div>

    <div class="grid grid-4">
      <div class="stat-card">
        <div class="stat-label">Today's Sales</div>
        <div class="stat-value">{{ s.todaySalesTotal | money }}</div>
        <div class="stat-sub">{{ s.todayBillCount }} bill(s)</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Cash Today</div>
        <div class="stat-value">{{ s.todayCashTotal | money }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Online Today</div>
        <div class="stat-value">{{ s.todayOnlineTotal | money }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Outstanding Credit</div>
        <div class="stat-value" [class.text-danger]="s.outstandingCredit > 0">{{ s.outstandingCredit | money }}</div>
        <div class="stat-sub"><a routerLink="/payments">Record payment →</a></div>
      </div>
    </div>

    <div class="grid grid-2" style="margin-top:16px;">
      <div class="card">
        <h3 style="margin-top:0">Top Varieties Today</h3>
        <table mat-table [dataSource]="s.topVarietiesToday" class="data-table" *ngIf="s.topVarietiesToday.length; else emptyTop">
          <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Variety</th>
            <td mat-cell *matCellDef="let v">{{ v.varietyName }}</td></ng-container>
          <ng-container matColumnDef="qty"><th mat-header-cell *matHeaderCellDef class="text-right">Qty</th>
            <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.quantityKg | qty }}</td></ng-container>
          <ng-container matColumnDef="rev"><th mat-header-cell *matHeaderCellDef class="text-right">Revenue</th>
            <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.revenue | money }}</td></ng-container>
          <tr mat-header-row *matHeaderRowDef="topCols"></tr>
          <tr mat-row *matRowDef="let r; columns: topCols"></tr>
        </table>
        <ng-template #emptyTop><p class="text-muted">No sales recorded today.</p></ng-template>
      </div>

      <div class="card">
        <h3 style="margin-top:0">Current Stock</h3>
        <table mat-table [dataSource]="s.currentStock" class="data-table">
          <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Variety</th>
            <td mat-cell *matCellDef="let r">{{ r.varietyName }}</td></ng-container>
          <ng-container matColumnDef="remaining"><th mat-header-cell *matHeaderCellDef class="text-right">Remaining</th>
            <td mat-cell *matCellDef="let r" class="text-right text-mono">
              <span [class]="r.remainingKg < 50 ? 'chip-danger' : 'chip-ok'">{{ r.remainingKg | qty }}</span>
            </td></ng-container>
          <tr mat-header-row *matHeaderRowDef="stockCols"></tr>
          <tr mat-row *matRowDef="let r; columns: stockCols"></tr>
        </table>
      </div>
    </div>
  </div>
  `,
  styles: [`.text-danger { color: #dc2626; }`],
})
export class DashboardComponent {
  private api = inject(DashboardApi);
  summary = signal<DashboardSummary | null>(null);
  topCols = ['name', 'qty', 'rev'];
  stockCols = ['name', 'remaining'];

  ngOnInit() { this.api.summary().subscribe(s => this.summary.set(s)); }
}
