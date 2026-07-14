import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CustomerApi, PaymentApi } from '../../core/api/api.service';
import { Customer, PaymentMode } from '../../core/models/models';
import { MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-payments',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, MatCardModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatRadioModule, MatDatepickerModule, MatAutocompleteModule, MoneyPipe,
  ],
  template: `
  <div class="page">
    <div class="page-header"><h1>Record Payment</h1></div>

    <div class="card" style="max-width:600px;">
      <form [formGroup]="form" (ngSubmit)="submit()" style="display:flex;flex-direction:column;gap:8px;">
        <mat-form-field>
          <mat-label>Customer</mat-label>
          <input matInput [(ngModel)]="query" [ngModelOptions]="{ standalone: true }"
                 [matAutocomplete]="cAuto" (input)="search()">
          <mat-autocomplete #cAuto (optionSelected)="pick($event.option.value)" [displayWith]="display">
            <mat-option *ngFor="let c of customers()" [value]="c">
              {{ c.name }} <span class="text-muted">{{ c.phone }}</span>
              <span *ngIf="(c.creditBalance || 0) > 0" class="chip-danger" style="margin-left:8px;">
                {{ c.creditBalance | money }}
              </span>
            </mat-option>
          </mat-autocomplete>
        </mat-form-field>

        <div *ngIf="selected()" class="row" style="padding:8px;background:#f3f4f6;border-radius:6px;">
          <b>{{ selected()!.name }}</b>
          <span class="spacer"></span>
          <span>Outstanding: <b>{{ selected()!.creditBalance | money }}</b></span>
        </div>

        <mat-form-field>
          <mat-label>Amount</mat-label>
          <input matInput type="number" step="0.01" formControlName="amount">
        </mat-form-field>

        <mat-radio-group formControlName="mode">
          <mat-radio-button value="CASH">Cash</mat-radio-button>
          <mat-radio-button value="ONLINE">Online</mat-radio-button>
        </mat-radio-group>

        <mat-form-field>
          <mat-label>Reference (UPI ref, cheque #, etc.)</mat-label>
          <input matInput formControlName="referenceNo">
        </mat-form-field>

        <mat-form-field>
          <mat-label>Payment Date</mat-label>
          <input matInput [matDatepicker]="d" formControlName="paymentDate">
          <mat-datepicker-toggle matIconSuffix [for]="d"></mat-datepicker-toggle>
          <mat-datepicker #d></mat-datepicker>
        </mat-form-field>

        <div class="row">
          <span class="spacer"></span>
          <button mat-flat-button color="primary" type="submit" [disabled]="!selected() || form.invalid">
            <mat-icon>save</mat-icon> Save Payment
          </button>
        </div>
      </form>
    </div>
  </div>
  `,
})
export class PaymentsComponent {
  private fb = inject(FormBuilder);
  private customerApi = inject(CustomerApi);
  private paymentApi = inject(PaymentApi);
  private snack = inject(MatSnackBar);

  customers = signal<Customer[]>([]);
  selected = signal<Customer | null>(null);
  query = '';

  form = this.fb.nonNullable.group({
    amount: [0, [Validators.required, Validators.min(0.01)]],
    mode: ['CASH' as PaymentMode, Validators.required],
    referenceNo: [''],
    paymentDate: [new Date(), Validators.required],
  });

  ngOnInit() { this.search(); }
  search() { this.customerApi.list(this.query || undefined).subscribe(v => this.customers.set(v.slice(0, 20))); }
  display(c: Customer) { return c ? c.name : ''; }
  pick(c: Customer) { this.selected.set(c); this.query = c.name; }

  submit() {
    if (!this.selected() || this.form.invalid) return;
    const raw = this.form.getRawValue();
    const iso = (raw.paymentDate as unknown as Date).toISOString().substring(0, 10);
    this.paymentApi.create({
      customerId: this.selected()!.id,
      amount: raw.amount,
      mode: raw.mode,
      referenceNo: raw.referenceNo,
      paymentDate: iso,
    }).subscribe(() => {
      this.snack.open('Payment recorded', 'OK', { duration: 3000 });
      this.form.reset({ amount: 0, mode: 'CASH', referenceNo: '', paymentDate: new Date() });
      this.selected.set(null);
      this.query = '';
      this.search();
    });
  }
}
