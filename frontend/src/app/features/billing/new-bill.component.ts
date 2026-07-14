import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatTableModule } from '@angular/material/table';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BillApi, CustomerApi, VarietyApi } from '../../core/api/api.service';
import { AuthService } from '../../core/auth/auth.service';
import { Customer, PaymentMode, Variety } from '../../core/models/models';
import { MoneyPipe } from '../../shared/money.pipe';
import { CustomerDialogComponent } from '../customers/customer-dialog.component';

interface Line {
  varietyId: number | null;
  varietyName: string;
  quantityKg: number;
  pricePerKg: number;
  gstRate: number;
}

@Component({
  selector: 'app-new-bill',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatRadioModule, MatTableModule,
    MatAutocompleteModule, MatDatepickerModule, MatDialogModule, MoneyPipe,
  ],
  template: `
  <div class="page">
    <div class="page-header">
      <h1>New Bill</h1>
      <button mat-button (click)="cancel()"><mat-icon>close</mat-icon> Cancel</button>
    </div>

    <div class="new-bill-grid">
      <div>
        <div class="card">
          <div class="row" style="gap:16px;">
            <mat-form-field style="width:180px;">
              <mat-label>Date</mat-label>
              <input matInput [matDatepicker]="d" [(ngModel)]="billDate">
              <mat-datepicker-toggle matIconSuffix [for]="d"></mat-datepicker-toggle>
              <mat-datepicker #d></mat-datepicker>
            </mat-form-field>

            <mat-form-field style="flex:1;">
              <mat-label>Customer (leave blank for walk-in)</mat-label>
              <input matInput [(ngModel)]="customerQuery" [matAutocomplete]="cAuto" (input)="searchCustomers()">
              <mat-autocomplete #cAuto (optionSelected)="pickCustomer($event.option.value)" [displayWith]="displayCustomer">
                <mat-option *ngFor="let c of customers()" [value]="c">{{ c.name }} <span class="text-muted">{{ c.phone }}</span></mat-option>
              </mat-autocomplete>
              <button matSuffix mat-icon-button (click)="newCustomer()" type="button" title="Add customer">
                <mat-icon>person_add</mat-icon>
              </button>
            </mat-form-field>
          </div>
          <div *ngIf="selectedCustomer()" class="row text-muted" style="gap:12px;">
            <mat-icon fontIcon="person"></mat-icon>
            <span>{{ selectedCustomer()!.name }}</span>
            <span *ngIf="selectedCustomer()!.phone">| {{ selectedCustomer()!.phone }}</span>
            <span *ngIf="selectedCustomer()!.gstin">| GSTIN: {{ selectedCustomer()!.gstin }}</span>
            <span *ngIf="(selectedCustomer()!.creditBalance || 0) > 0" class="chip-danger">
              Credit: {{ selectedCustomer()!.creditBalance | money }}
            </span>
            <button mat-icon-button (click)="clearCustomer()"><mat-icon>close</mat-icon></button>
          </div>
        </div>

        <div class="card">
          <h3 style="margin-top:0">Items</h3>
          <table class="items-table">
            <thead>
              <tr>
                <th style="width:40%">Variety</th>
                <th class="text-right" style="width:15%">Qty (kg)</th>
                <th class="text-right" style="width:15%">Price/kg</th>
                <th class="text-right" style="width:10%">GST %</th>
                <th class="text-right" style="width:15%">Line Total</th>
                <th style="width:5%"></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let l of lines(); let i = index">
                <td>
                  <mat-form-field style="width:100%">
                    <mat-select [(ngModel)]="l.varietyId" (selectionChange)="onVarietyChange(l, $event.value)">
                      <mat-option *ngFor="let v of varieties()" [value]="v.id">{{ v.name }}</mat-option>
                    </mat-select>
                  </mat-form-field>
                </td>
                <td>
                  <mat-form-field style="width:100%">
                    <input matInput type="number" step="0.001" [(ngModel)]="l.quantityKg" (ngModelChange)="recalc()">
                  </mat-form-field>
                </td>
                <td>
                  <mat-form-field style="width:100%">
                    <input matInput type="number" step="0.01" [(ngModel)]="l.pricePerKg" (ngModelChange)="recalc()">
                  </mat-form-field>
                </td>
                <td>
                  <mat-form-field style="width:100%">
                    <input matInput type="number" step="0.01" [(ngModel)]="l.gstRate" (ngModelChange)="recalc()">
                  </mat-form-field>
                </td>
                <td class="text-right text-mono">{{ lineTotal(l) | money }}</td>
                <td>
                  <button mat-icon-button (click)="removeLine(i)"><mat-icon>delete</mat-icon></button>
                </td>
              </tr>
            </tbody>
          </table>
          <button mat-stroked-button (click)="addLine()">
            <mat-icon>add</mat-icon> Add Item
          </button>
        </div>
      </div>

      <div>
        <div class="card totals">
          <h3 style="margin-top:0">Summary</h3>
          <div class="row"><span>Subtotal</span><span class="spacer"></span><span class="text-mono">{{ subtotal() | money }}</span></div>
          <div class="row"><span>GST</span><span class="spacer"></span><span class="text-mono">{{ gstTotal() | money }}</span></div>
          <hr>
          <div class="row" style="font-size:18px;font-weight:500;">
            <span>Total</span><span class="spacer"></span><span class="text-mono">{{ total() | money }}</span>
          </div>

          <h4 style="margin-top:24px;margin-bottom:8px;">Payment Mode</h4>
          <mat-radio-group [(ngModel)]="paymentMode" (change)="onModeChange()">
            <mat-radio-button value="CASH">Cash</mat-radio-button>
            <mat-radio-button value="ONLINE">Online</mat-radio-button>
            <mat-radio-button value="SPLIT">Split</mat-radio-button>
            <mat-radio-button value="CREDIT" [disabled]="!selectedCustomer()">Credit</mat-radio-button>
          </mat-radio-group>

          <div *ngIf="paymentMode === 'SPLIT'" style="margin-top:12px;">
            <mat-form-field style="width:100%;">
              <mat-label>Cash Amount</mat-label>
              <input matInput type="number" step="0.01" [(ngModel)]="cashAmt">
            </mat-form-field>
            <mat-form-field style="width:100%;">
              <mat-label>Online Amount</mat-label>
              <input matInput type="number" step="0.01" [(ngModel)]="onlineAmt">
            </mat-form-field>
          </div>

          <div *ngIf="paymentMode === 'CREDIT'" class="chip-danger" style="margin-top:8px; padding:10px; display:block;">
            This bill will be added to customer's credit balance.
          </div>

          <button mat-flat-button color="primary" style="width:100%;margin-top:16px;height:48px;font-size:16px;"
                  (click)="save()" [disabled]="!canSave()">
            <mat-icon>save</mat-icon> Save Bill & Print
          </button>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .new-bill-grid { display: grid; grid-template-columns: 1fr 340px; gap: 16px; }
    @media (max-width: 900px) { .new-bill-grid { grid-template-columns: 1fr; } }
    .items-table { width: 100%; border-collapse: collapse; }
    .items-table th { text-align: left; padding: 4px 8px; font-size: 12px; color: #6b7280; font-weight: 500; }
    .items-table td { padding: 2px 8px; vertical-align: middle; }
    .items-table mat-form-field { margin-bottom: -1.25em; }
    .totals hr { border: none; border-top: 1px solid #e5e7eb; margin: 8px 0; }
    .totals mat-radio-button { display: block; margin: 4px 0; }
  `],
})
export class NewBillComponent {
  private fb = inject(FormBuilder);
  private customerApi = inject(CustomerApi);
  private varietyApi = inject(VarietyApi);
  private billApi = inject(BillApi);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  private router = inject(Router);
  private auth = inject(AuthService);

  varieties = signal<Variety[]>([]);
  customers = signal<Customer[]>([]);
  customerQuery = '';
  selectedCustomer = signal<Customer | null>(null);
  lines = signal<Line[]>([this.emptyLine()]);
  paymentMode: PaymentMode = 'CASH';
  cashAmt = 0;
  onlineAmt = 0;
  billDate: Date | string = new Date();

  subtotal = computed(() =>
    this.lines().reduce((s, l) => s + this.lineSubtotal(l), 0)
  );
  gstTotal = computed(() =>
    this.lines().reduce((s, l) => s + this.lineGst(l), 0)
  );
  total = computed(() => Number((this.subtotal() + this.gstTotal()).toFixed(2)));

  ngOnInit() {
    this.varietyApi.list(undefined, true).subscribe(v => this.varieties.set(v));
    this.searchCustomers();
  }

  emptyLine(): Line { return { varietyId: null, varietyName: '', quantityKg: 0, pricePerKg: 0, gstRate: 0 }; }
  addLine() { this.lines.set([...this.lines(), this.emptyLine()]); }
  removeLine(i: number) {
    const arr = [...this.lines()]; arr.splice(i, 1);
    if (!arr.length) arr.push(this.emptyLine());
    this.lines.set(arr);
  }
  recalc() { this.lines.set([...this.lines()]); }

  lineSubtotal(l: Line) { return Number(((l.quantityKg || 0) * (l.pricePerKg || 0)).toFixed(2)); }
  lineGst(l: Line) { return Number((this.lineSubtotal(l) * (l.gstRate || 0) / 100).toFixed(2)); }
  lineTotal(l: Line) { return Number((this.lineSubtotal(l) + this.lineGst(l)).toFixed(2)); }

  onVarietyChange(l: Line, id: number) {
    const v = this.varieties().find(x => x.id === id);
    if (v) {
      l.varietyName = v.name;
      if (!l.gstRate) l.gstRate = v.defaultGstRate;
      this.recalc();
    }
  }

  searchCustomers() {
    this.customerApi.list(this.customerQuery || undefined).subscribe(v => this.customers.set(v.slice(0, 20)));
  }
  displayCustomer(c: Customer) { return c ? c.name : ''; }
  pickCustomer(c: Customer) {
    this.selectedCustomer.set(c);
    this.customerQuery = c.name;
  }
  clearCustomer() { this.selectedCustomer.set(null); this.customerQuery = ''; if (this.paymentMode === 'CREDIT') this.paymentMode = 'CASH'; }

  newCustomer() {
    this.dialog.open(CustomerDialogComponent, { data: null, width: '480px' })
      .afterClosed().subscribe((c: Customer | null) => {
        if (c) { this.selectedCustomer.set(c); this.customerQuery = c.name; }
      });
  }

  onModeChange() {
    if (this.paymentMode === 'SPLIT') {
      this.cashAmt = 0;
      this.onlineAmt = this.total();
    }
  }

  canSave() {
    return this.lines().some(l => l.varietyId && l.quantityKg > 0 && l.pricePerKg > 0);
  }

  save() {
    const valid = this.lines().filter(l => l.varietyId && l.quantityKg > 0);
    if (!valid.length) return;
    if (this.paymentMode === 'CREDIT' && !this.selectedCustomer()) {
      this.snack.open('Credit sale requires a customer', 'OK', { duration: 4000 });
      return;
    }
    const d = this.billDate as Date;
    const iso = (d instanceof Date ? d : new Date(d)).toISOString().substring(0, 10);

    let paidAmount = this.total();
    if (this.paymentMode === 'CREDIT') paidAmount = 0;
    else if (this.paymentMode === 'SPLIT') paidAmount = Number(((this.cashAmt || 0) + (this.onlineAmt || 0)).toFixed(2));

    this.billApi.create({
      billDate: iso,
      customerId: this.selectedCustomer()?.id ?? null,
      paymentMode: this.paymentMode,
      paidAmount,
      items: valid.map(l => ({
        varietyId: l.varietyId,
        quantityKg: l.quantityKg,
        pricePerKg: l.pricePerKg,
        gstRate: l.gstRate ?? 0,
      })),
    }).subscribe(bill => {
      this.snack.open(`Bill ${bill.billNumber} saved`, 'OK', { duration: 3000 });
      const token = this.auth.token();
      if (token) this.billApi.openPdf(bill.id, token);
      this.router.navigate(['/billing']);
    });
  }

  cancel() { this.router.navigate(['/billing']); }
}
