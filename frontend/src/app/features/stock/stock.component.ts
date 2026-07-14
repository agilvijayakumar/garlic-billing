import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { StockApi, SupplierApi, VarietyApi } from '../../core/api/api.service';
import { CurrentStockRow, StockEntry, Supplier, Variety } from '../../core/models/models';
import { QtyPipe, MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-stock',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatDatepickerModule, MatButtonToggleModule, MatTabsModule, MoneyPipe, QtyPipe,
  ],
  template: `
  <div class="page">
    <div class="page-header"><h1>Stock In</h1></div>

    <mat-tab-group>
      <mat-tab label="Record New Stock">
        <div class="card" style="margin-top:16px;">
          <form [formGroup]="form" (ngSubmit)="submit()" class="stock-form">
            <mat-form-field>
              <mat-label>Date</mat-label>
              <input matInput [matDatepicker]="d" formControlName="entryDate">
              <mat-datepicker-toggle matIconSuffix [for]="d"></mat-datepicker-toggle>
              <mat-datepicker #d></mat-datepicker>
            </mat-form-field>

            <mat-form-field>
              <mat-label>Garlic Variety</mat-label>
              <mat-select formControlName="varietyId">
                <mat-option *ngFor="let v of varieties()" [value]="v.id">{{ v.name }}</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field>
              <mat-label>Supplier</mat-label>
              <mat-select formControlName="supplierId">
                <mat-option [value]="null">— None —</mat-option>
                <mat-option *ngFor="let s of suppliers()" [value]="s.id">{{ s.name }}</mat-option>
              </mat-select>
            </mat-form-field>

            <div class="qty-row">
              <mat-form-field style="flex:1;">
                <mat-label>Quantity</mat-label>
                <input matInput type="number" step="0.001" formControlName="quantity">
              </mat-form-field>
              <mat-button-toggle-group [(ngModel)]="unit" [ngModelOptions]="{ standalone: true }">
                <mat-button-toggle value="kg">kg</mat-button-toggle>
                <mat-button-toggle value="tonnes">tonnes</mat-button-toggle>
              </mat-button-toggle-group>
            </div>

            <mat-form-field>
              <mat-label>Purchase Price per Kg (Rs.)</mat-label>
              <input matInput type="number" step="0.01" formControlName="pricePerKg">
            </mat-form-field>

            <mat-form-field style="grid-column: 1 / -1;">
              <mat-label>Notes</mat-label>
              <input matInput formControlName="notes">
            </mat-form-field>

            <div style="grid-column: 1 / -1; text-align:right;">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
                <mat-icon>save</mat-icon> Save Entry
              </button>
            </div>
          </form>
        </div>

        <div class="card">
          <h3 style="margin-top:0">Recent Stock Entries</h3>
          <table mat-table [dataSource]="entries()" class="data-table">
            <ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let e">{{ e.entryDate }}</td></ng-container>
            <ng-container matColumnDef="variety"><th mat-header-cell *matHeaderCellDef>Variety</th>
              <td mat-cell *matCellDef="let e">{{ e.varietyName }}</td></ng-container>
            <ng-container matColumnDef="supplier"><th mat-header-cell *matHeaderCellDef>Supplier</th>
              <td mat-cell *matCellDef="let e">{{ e.supplierName || '-' }}</td></ng-container>
            <ng-container matColumnDef="qty"><th mat-header-cell *matHeaderCellDef class="text-right">Quantity</th>
              <td mat-cell *matCellDef="let e" class="text-right text-mono">{{ e.quantityKg | qty }}</td></ng-container>
            <ng-container matColumnDef="price"><th mat-header-cell *matHeaderCellDef class="text-right">Price/kg</th>
              <td mat-cell *matCellDef="let e" class="text-right text-mono">{{ e.pricePerKg | money }}</td></ng-container>
            <tr mat-header-row *matHeaderRowDef="entryCols"></tr>
            <tr mat-row *matRowDef="let r; columns: entryCols"></tr>
          </table>
        </div>
      </mat-tab>

      <mat-tab label="Current Stock">
        <div class="card" style="margin-top:16px;">
          <table mat-table [dataSource]="current()" class="data-table">
            <ng-container matColumnDef="variety"><th mat-header-cell *matHeaderCellDef>Variety</th>
              <td mat-cell *matCellDef="let r">{{ r.varietyName }}</td></ng-container>
            <ng-container matColumnDef="in"><th mat-header-cell *matHeaderCellDef class="text-right">Total In</th>
              <td mat-cell *matCellDef="let r" class="text-right text-mono">{{ r.totalInKg | qty }}</td></ng-container>
            <ng-container matColumnDef="sold"><th mat-header-cell *matHeaderCellDef class="text-right">Sold</th>
              <td mat-cell *matCellDef="let r" class="text-right text-mono">{{ r.soldKg | qty }}</td></ng-container>
            <ng-container matColumnDef="remaining"><th mat-header-cell *matHeaderCellDef class="text-right">Remaining</th>
              <td mat-cell *matCellDef="let r" class="text-right text-mono">
                <span [class]="r.remainingKg < 50 ? 'chip-danger' : 'chip-ok'">{{ r.remainingKg | qty }}</span>
              </td></ng-container>
            <ng-container matColumnDef="avg"><th mat-header-cell *matHeaderCellDef class="text-right">Avg Cost/kg</th>
              <td mat-cell *matCellDef="let r" class="text-right text-mono">{{ r.avgCostPerKg | money }}</td></ng-container>
            <tr mat-header-row *matHeaderRowDef="currentCols"></tr>
            <tr mat-row *matRowDef="let r; columns: currentCols"></tr>
          </table>
        </div>
      </mat-tab>
    </mat-tab-group>
  </div>
  `,
  styles: [`
    .stock-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
    .qty-row { display: flex; gap: 8px; align-items: flex-start; }
    .qty-row mat-button-toggle-group { margin-top: 8px; height: 40px; }
  `],
})
export class StockComponent {
  private fb = inject(FormBuilder);
  private stockApi = inject(StockApi);
  private varietyApi = inject(VarietyApi);
  private supplierApi = inject(SupplierApi);
  private snack = inject(MatSnackBar);

  varieties = signal<Variety[]>([]);
  suppliers = signal<Supplier[]>([]);
  entries = signal<StockEntry[]>([]);
  current = signal<CurrentStockRow[]>([]);

  unit: 'kg' | 'tonnes' = 'kg';
  entryCols = ['date', 'variety', 'supplier', 'qty', 'price'];
  currentCols = ['variety', 'in', 'sold', 'remaining', 'avg'];

  form = this.fb.nonNullable.group({
    entryDate: [new Date(), Validators.required],
    varietyId: [null as number | null, Validators.required],
    supplierId: [null as number | null],
    quantity: [0, [Validators.required, Validators.min(0.001)]],
    pricePerKg: [0, [Validators.required, Validators.min(0)]],
    notes: [''],
  });

  ngOnInit() {
    this.varietyApi.list(undefined, true).subscribe(v => this.varieties.set(v));
    this.supplierApi.list().subscribe(v => this.suppliers.set(v));
    this.loadEntries();
    this.loadCurrent();
  }

  loadEntries() { this.stockApi.listEntries().subscribe(v => this.entries.set(v)); }
  loadCurrent() { this.stockApi.current().subscribe(v => this.current.set(v)); }

  submit() {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const qtyKg = this.unit === 'tonnes' ? raw.quantity * 1000 : raw.quantity;
    const d = raw.entryDate as unknown as Date;
    const iso = d.toISOString().substring(0, 10);
    this.stockApi.createEntry({
      entryDate: iso,
      varietyId: raw.varietyId,
      supplierId: raw.supplierId,
      quantityKg: qtyKg,
      pricePerKg: raw.pricePerKg,
      notes: raw.notes,
    }).subscribe(() => {
      this.snack.open('Stock entry saved', 'OK', { duration: 3000 });
      this.form.patchValue({ quantity: 0, pricePerKg: 0, notes: '' });
      this.loadEntries();
      this.loadCurrent();
    });
  }
}
