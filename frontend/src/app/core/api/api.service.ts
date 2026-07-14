import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AppUser, Bill, Customer, CurrentStockRow, DashboardSummary, Page, PaymentMode,
  ProfitReport, SalesReport, Settings, StockEntry, StockReport, Supplier, Variety,
} from '../models/models';

const base = environment.apiBase;

@Injectable({ providedIn: 'root' })
export class VarietyApi {
  constructor(private http: HttpClient) {}
  list(q?: string, active?: boolean): Observable<Variety[]> {
    let p = new HttpParams();
    if (q) p = p.set('q', q);
    if (active !== undefined) p = p.set('active', String(active));
    return this.http.get<Variety[]>(`${base}/varieties`, { params: p });
  }
  create(body: Partial<Variety>): Observable<Variety> { return this.http.post<Variety>(`${base}/varieties`, body); }
  update(id: number, body: Partial<Variety>): Observable<Variety> { return this.http.put<Variety>(`${base}/varieties/${id}`, body); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${base}/varieties/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class SupplierApi {
  constructor(private http: HttpClient) {}
  list(q?: string): Observable<Supplier[]> {
    let p = new HttpParams();
    if (q) p = p.set('q', q);
    return this.http.get<Supplier[]>(`${base}/suppliers`, { params: p });
  }
  create(body: Partial<Supplier>): Observable<Supplier> { return this.http.post<Supplier>(`${base}/suppliers`, body); }
  update(id: number, body: Partial<Supplier>): Observable<Supplier> { return this.http.put<Supplier>(`${base}/suppliers/${id}`, body); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${base}/suppliers/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class CustomerApi {
  constructor(private http: HttpClient) {}
  list(q?: string): Observable<Customer[]> {
    let p = new HttpParams();
    if (q) p = p.set('q', q);
    return this.http.get<Customer[]>(`${base}/customers`, { params: p });
  }
  get(id: number): Observable<Customer> { return this.http.get<Customer>(`${base}/customers/${id}`); }
  create(body: Partial<Customer>): Observable<Customer> { return this.http.post<Customer>(`${base}/customers`, body); }
  update(id: number, body: Partial<Customer>): Observable<Customer> { return this.http.put<Customer>(`${base}/customers/${id}`, body); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${base}/customers/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class StockApi {
  constructor(private http: HttpClient) {}
  listEntries(from?: string, to?: string): Observable<StockEntry[]> {
    let p = new HttpParams();
    if (from) p = p.set('from', from);
    if (to) p = p.set('to', to);
    return this.http.get<StockEntry[]>(`${base}/stock/entries`, { params: p });
  }
  createEntry(body: any): Observable<StockEntry> { return this.http.post<StockEntry>(`${base}/stock/entries`, body); }
  current(): Observable<CurrentStockRow[]> { return this.http.get<CurrentStockRow[]>(`${base}/stock/current`); }
}

@Injectable({ providedIn: 'root' })
export class BillApi {
  constructor(private http: HttpClient) {}
  create(body: any): Observable<Bill> { return this.http.post<Bill>(`${base}/bills`, body); }
  search(opts: {
    from?: string; to?: string; customerId?: number; mode?: PaymentMode; q?: string;
    page?: number; size?: number;
  }): Observable<Page<Bill>> {
    let p = new HttpParams();
    Object.entries(opts).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') p = p.set(k, String(v)); });
    return this.http.get<Page<Bill>>(`${base}/bills`, { params: p });
  }
  get(id: number): Observable<Bill> { return this.http.get<Bill>(`${base}/bills/${id}`); }
  voidBill(id: number, reason: string): Observable<Bill> {
    return this.http.post<Bill>(`${base}/bills/${id}/void`, { reason });
  }
  pdfUrl(id: number): string { return `${base}/bills/${id}/pdf`; }
  openPdf(id: number, token: string): void {
    // Server needs auth header, so we fetch as blob and open.
    fetch(this.pdfUrl(id), { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
      });
  }
}

@Injectable({ providedIn: 'root' })
export class PaymentApi {
  constructor(private http: HttpClient) {}
  create(body: any): Observable<any[]> { return this.http.post<any[]>(`${base}/payments`, body); }
}

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  constructor(private http: HttpClient) {}
  summary(): Observable<DashboardSummary> { return this.http.get<DashboardSummary>(`${base}/dashboard/summary`); }
}

@Injectable({ providedIn: 'root' })
export class ReportApi {
  constructor(private http: HttpClient) {}
  sales(from: string, to: string): Observable<SalesReport> {
    return this.http.get<SalesReport>(`${base}/reports/sales`, { params: { from, to } });
  }
  stock(from: string, to: string): Observable<StockReport> {
    return this.http.get<StockReport>(`${base}/reports/stock`, { params: { from, to } });
  }
  profit(from: string, to: string): Observable<ProfitReport> {
    return this.http.get<ProfitReport>(`${base}/reports/profit`, { params: { from, to } });
  }
  csvUrl(kind: 'sales' | 'stock' | 'profit', from: string, to: string): string {
    return `${base}/reports/${kind}?from=${from}&to=${to}&format=csv`;
  }
  downloadCsv(kind: 'sales' | 'stock' | 'profit', from: string, to: string, token: string): void {
    fetch(this.csvUrl(kind, from, to), { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${kind}_${from}_${to}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      });
  }
}

@Injectable({ providedIn: 'root' })
export class UserApi {
  constructor(private http: HttpClient) {}
  list(): Observable<AppUser[]> { return this.http.get<AppUser[]>(`${base}/users`); }
  create(body: any): Observable<AppUser> { return this.http.post<AppUser>(`${base}/users`, body); }
  update(id: number, body: any): Observable<AppUser> { return this.http.put<AppUser>(`${base}/users/${id}`, body); }
  resetPassword(id: number, newPassword: string): Observable<void> {
    return this.http.post<void>(`${base}/users/${id}/reset-password`, { newPassword });
  }
  deactivate(id: number): Observable<void> { return this.http.delete<void>(`${base}/users/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class SettingsApi {
  constructor(private http: HttpClient) {}
  get(): Observable<Settings> { return this.http.get<Settings>(`${base}/settings`); }
  update(body: Settings): Observable<Settings> { return this.http.put<Settings>(`${base}/settings`, body); }
}
