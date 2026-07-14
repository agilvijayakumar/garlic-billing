import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: 'change-password', loadComponent: () => import('./features/auth/change-password.component').then(m => m.ChangePasswordComponent), canActivate: [authGuard] },

  {
    path: '',
    loadComponent: () => import('./layouts/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard',  loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'stock',      loadComponent: () => import('./features/stock/stock.component').then(m => m.StockComponent) },
      { path: 'billing/new',loadComponent: () => import('./features/billing/new-bill.component').then(m => m.NewBillComponent) },
      { path: 'billing',    loadComponent: () => import('./features/billing/bills-list.component').then(m => m.BillsListComponent) },
      { path: 'billing/:id',loadComponent: () => import('./features/billing/bill-view.component').then(m => m.BillViewComponent) },
      { path: 'customers',  loadComponent: () => import('./features/customers/customers.component').then(m => m.CustomersComponent) },
      { path: 'suppliers',  loadComponent: () => import('./features/suppliers/suppliers.component').then(m => m.SuppliersComponent) },
      { path: 'varieties',  loadComponent: () => import('./features/varieties/varieties.component').then(m => m.VarietiesComponent) },
      { path: 'payments',   loadComponent: () => import('./features/payments/payments.component').then(m => m.PaymentsComponent) },
      { path: 'reports',    loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent) },
      { path: 'users',      canActivate: [adminGuard], loadComponent: () => import('./features/users/users.component').then(m => m.UsersComponent) },
      { path: 'settings',   loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent) },
    ],
  },

  { path: '**', redirectTo: 'dashboard' },
];
