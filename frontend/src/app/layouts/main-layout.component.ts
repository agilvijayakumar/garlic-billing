import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../core/auth/auth.service';

interface NavItem { path: string; label: string; icon: string; adminOnly?: boolean; }

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule, RouterLink, RouterLinkActive, RouterOutlet,
    MatSidenavModule, MatToolbarModule, MatIconModule, MatListModule,
    MatButtonModule, MatMenuModule, MatDividerModule,
  ],
  template: `
  <mat-sidenav-container class="container">
    <mat-sidenav #drawer mode="side" opened class="sidenav">
      <div class="brand">
        <mat-icon>local_florist</mat-icon>
        <span>Garlic Billing</span>
      </div>
      <mat-nav-list>
        <a *ngFor="let n of visibleNav()" mat-list-item [routerLink]="n.path" routerLinkActive="active">
          <mat-icon matListItemIcon>{{ n.icon }}</mat-icon>
          <span matListItemTitle>{{ n.label }}</span>
        </a>
      </mat-nav-list>
    </mat-sidenav>

    <mat-sidenav-content>
      <mat-toolbar color="primary" class="topbar no-print">
        <button mat-icon-button (click)="drawer.toggle()"><mat-icon>menu</mat-icon></button>
        <span class="title">{{ pageTitle() }}</span>
        <span class="spacer"></span>
        <button mat-button [matMenuTriggerFor]="userMenu">
          <mat-icon>account_circle</mat-icon>
          {{ auth.user()?.name }}
        </button>
        <mat-menu #userMenu="matMenu">
          <button mat-menu-item routerLink="/change-password">
            <mat-icon>lock</mat-icon> Change Password
          </button>
          <mat-divider></mat-divider>
          <button mat-menu-item (click)="auth.logout()">
            <mat-icon>logout</mat-icon> Log Out
          </button>
        </mat-menu>
      </mat-toolbar>
      <router-outlet />
    </mat-sidenav-content>
  </mat-sidenav-container>
  `,
  styles: [`
    .container { height: 100vh; }
    .sidenav { width: 240px; background: #1e293b; color: #cbd5e1; }
    .brand {
      display: flex; align-items: center; gap: 8px;
      padding: 16px 20px; font-size: 18px; font-weight: 500;
      color: white; border-bottom: 1px solid #334155;
    }
    .brand mat-icon { color: #22d3ee; }
    mat-nav-list a { color: #cbd5e1 !important; }
    mat-nav-list a.active { background: #334155; color: white !important; }
    mat-nav-list a.active mat-icon { color: #22d3ee; }
    .topbar { position: sticky; top: 0; z-index: 5; }
    .topbar .title { margin-left: 8px; font-size: 18px; }
    .spacer { flex: 1 1 auto; }
  `],
})
export class MainLayoutComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  private navItems: NavItem[] = [
    { path: '/dashboard',   label: 'Dashboard', icon: 'dashboard' },
    { path: '/billing/new', label: 'New Bill',  icon: 'add_shopping_cart' },
    { path: '/billing',     label: 'Bills',     icon: 'receipt_long' },
    { path: '/stock',       label: 'Stock In',  icon: 'inventory_2' },
    { path: '/customers',   label: 'Customers', icon: 'people' },
    { path: '/suppliers',   label: 'Suppliers', icon: 'local_shipping' },
    { path: '/varieties',   label: 'Varieties', icon: 'category' },
    { path: '/payments',    label: 'Payments',  icon: 'payments' },
    { path: '/reports',     label: 'Reports',   icon: 'insights' },
    { path: '/users',       label: 'Users',     icon: 'admin_panel_settings', adminOnly: true },
    { path: '/settings',    label: 'Settings',  icon: 'settings' },
  ];

  visibleNav = computed(() => this.navItems.filter(n => !n.adminOnly || this.auth.isAdmin()));

  pageTitle = signal('');

  constructor() {
    this.router.events.subscribe(() => {
      const url = this.router.url.split('?')[0];
      const match = this.navItems.find(n => url === n.path || url.startsWith(n.path + '/'));
      this.pageTitle.set(match?.label ?? '');
    });

    effect(() => {
      const u = this.auth.user();
      if (u?.mustChangePassword) {
        this.router.navigate(['/change-password']);
      }
    });
  }
}
