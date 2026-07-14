import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { ReportApi } from '../../core/api/api.service';
import { ProfitReport, SalesReport, StockReport } from '../../core/models/models';
import { MoneyPipe, QtyPipe } from '../../shared/money.pipe';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    CommonModule, FormsModule, MatCardModule, MatTabsModule, MatTableModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatDatepickerModule,
    MoneyPipe, QtyPipe,
  ],
  template: `
  <div class="page">
    <div class="page-header"><h1>Reports</h1></div>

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
        <button mat-flat-button color="primary" (click)="loadAll()">Run Reports</button>
      </div>
    </div>

    <mat-tab-group>
      <mat-tab label="Sales">
        <div class="card" *ngIf="sales() as r">
          <div class="row" style="margin-bottom:12px;">
            <div><b>Total Revenue:</b> {{ r.totalRevenue | money }}</div>
            <span class="spacer"></span>
            <button mat-stroked-button (click)="download('sales')"><mat-icon>download</mat-icon> Export CSV</button>
          </div>

          <h4>By Variety</h4>
          <table mat-table [dataSource]="r.byVariety" class="data-table">
            <ng-container matColumnDef="n"><th mat-header-cell *matHeaderCellDef>Variety</th>
              <td mat-cell *matCellDef="let v">{{ v.varietyName }}</td></ng-container>
            <ng-container matColumnDef="q"><th mat-header-cell *matHeaderCellDef class="text-right">Qty</th>
              <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.quantityKg | qty }}</td></ng-container>
            <ng-container matColumnDef="r"><th mat-header-cell *matHeaderCellDef class="text-right">Revenue</th>
              <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.revenue | money }}</td></ng-container>
            <tr mat-header-row *matHeaderRowDef="['n','q','r']"></tr>
            <tr mat-row *matRowDef="let x; columns: ['n','q','r']"></tr>
          </table>

          <h4 style="margin-top:20px;">By Payment Mode</h4>
          <table mat-table [dataSource]="r.byMode" class="data-table">
            <ng-container matColumnDef="m"><th mat-header-cell *matHeaderCellDef>Mode</th>
              <td mat-cell *matCellDef="let x">{{ x.mode }}</td></ng-container>
            <ng-container matColumnDef="t"><th mat-header-cell *matHeaderCellDef class="text-right">Total</th>
              <td mat-cell *matCellDef="let x" class="text-right text-mono">{{ x.total | money }}</td></ng-container>
            <tr mat-header-row *matHeaderRowDef="['m','t']"></tr>
            <tr mat-row *matRowDef="let x; columns: ['m','t']"></tr>
          </table>
        </div>
      </mat-tab>

      <mat-tab label="Stock">
        <div class="card" *ngIf="stock() as r">
          <div class="row" style="margin-bottom:12px;">
            <span class="spacer"></span>
            <button mat-stroked-button (click)="download('stock')"><mat-icon>download</mat-icon> Export CSV</button>
          </div>
          <table mat-table [dataSource]="r.rows" class="data-table">
            <ng-container matColumnDef="n"><th mat-header-cell *matHeaderCellDef>Variety</th>
              <td mat-cell *matCellDef="let v">{{ v.varietyName }}</td></ng-container>
            <ng-container matColumnDef="in"><th mat-header-cell *matHeaderCellDef class="text-right">Incoming</th>
              <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.incoming | qty }}</td></ng-container>
            <ng-container matColumnDef="s"><th mat-header-cell *matHeaderCellDef class="text-right">Sold</th>
              <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.sold | qty }}</td></ng-container>
            <ng-container matColumnDef="c"><th mat-header-cell *matHeaderCellDef class="text-right">Closing</th>
              <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.closing | qty }}</td></ng-container>
            <tr mat-header-row *matHeaderRowDef="['n','in','s','c']"></tr>
            <tr mat-row *matRowDef="let x; columns: ['n','in','s','c']"></tr>
          </table>
        </div>
      </mat-tab>

      <mat-tab label="Profit">
        <div class="card" *ngIf="profit() as r">
          <div class="grid grid-4" style="margin-bottom:16px;">
            <div class="stat-card"><div class="stat-label">Revenue</div><div class="stat-value">{{ r.totalRevenue | money }}</div></div>
            <div class="stat-card"><div class="stat-label">COGS</div><div class="stat-value">{{ r.totalCogs | money }}</div></div>
            <div class="stat-card"><div class="stat-label">Gross Profit</div><div class="stat-value">{{ r.grossProfit | money }}</div></div>
            <div class="stat-card"><div class="stat-label">Margin</div><div class="stat-value">{{ r.marginPercent }}%</div></div>
          </div>
          <div class="row" style="margin-bottom:8px;">
            <span class="spacer"></span>
            <button mat-stroked-button (click)="download('profit')"><mat-icon>download</mat-icon> Export CSV</button>
          </div>
          <table mat-table [dataSource]="r.byVariety" class="data-table">
            <ng-container matColumnDef="n"><th mat-header-cell *matHeaderCellDef>Variety</th>
              <td mat-cell *matCellDef="let v">{{ v.varietyName }}</td></ng-container>
            <ng-container matColumnDef="q"><th mat-header-cell *matHeaderCellDef class="text-right">Qty</th>
              <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.quantityKg | qty }}</td></ng-container>
            <ng-container matColumnDef="r"><th mat-header-cell *matHeaderCellDef class="text-right">Revenue</th>
              <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.revenue | money }}</td></ng-container>
            <ng-container matColumnDef="c"><th mat-header-cell *matHeaderCellDef class="text-right">COGS</th>
              <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.cogs | money }}</td></ng-container>
            <ng-container matColumnDef="p"><th mat-header-cell *matHeaderCellDef class="text-right">Profit</th>
              <td mat-cell *matCellDef="let v" class="text-right text-mono">{{ v.profit | money }}</td></ng-container>
            <tr mat-header-row *matHeaderRowDef="['n','q','r','c','p']"></tr>
            <tr mat-row *matRowDef="let x; columns: ['n','q','r','c','p']"></tr>
          </table>
        </div>
      </mat-tab>
    </mat-tab-group>
  </div>
  `,
})
export class ReportsComponent {
  private api = inject(ReportApi);
  private auth = inject(AuthService);

  from: Date = firstOfMonth();
  to: Date = new Date();

  sales = signal<SalesReport | null>(null);
  stock = signal<StockReport | null>(null);
  profit = signal<ProfitReport | null>(null);

  ngOnInit() { this.loadAll(); }

  loadAll() {
    const f = this.iso(this.from), t = this.iso(this.to);
    this.api.sales(f, t).subscribe(r => this.sales.set(r));
    this.api.stock(f, t).subscribe(r => this.stock.set(r));
    this.api.profit(f, t).subscribe(r => this.profit.set(r));
  }

  download(kind: 'sales' | 'stock' | 'profit') {
    const token = this.auth.token();
    if (token) this.api.downloadCsv(kind, this.iso(this.from), this.iso(this.to), token);
  }

  private iso(d: Date) { return d.toISOString().substring(0, 10); }
}

function firstOfMonth() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
