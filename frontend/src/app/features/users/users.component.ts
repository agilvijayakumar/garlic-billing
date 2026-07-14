import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UserApi } from '../../core/api/api.service';
import { AppUser } from '../../core/models/models';
import { UserDialogComponent } from './user-dialog.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatIconModule, MatDialogModule],
  template: `
  <div class="page">
    <div class="page-header">
      <h1>Users</h1>
      <button mat-flat-button color="primary" (click)="openDialog()"><mat-icon>person_add</mat-icon> New User</button>
    </div>
    <div class="card">
      <table mat-table [dataSource]="items()" class="data-table">
        <ng-container matColumnDef="username"><th mat-header-cell *matHeaderCellDef>Username</th>
          <td mat-cell *matCellDef="let u">{{ u.username }}</td></ng-container>
        <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let u">{{ u.name }}</td></ng-container>
        <ng-container matColumnDef="role"><th mat-header-cell *matHeaderCellDef>Role</th>
          <td mat-cell *matCellDef="let u">{{ u.role }}</td></ng-container>
        <ng-container matColumnDef="active"><th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let u">
            <span [class]="u.active ? 'chip-ok' : 'chip-danger'">{{ u.active ? 'Active' : 'Inactive' }}</span>
          </td></ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef class="text-right"></th>
          <td mat-cell *matCellDef="let u" class="text-right">
            <button mat-icon-button (click)="openDialog(u)" title="Edit"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button (click)="reset(u)" title="Reset password"><mat-icon>vpn_key</mat-icon></button>
            <button mat-icon-button *ngIf="u.active" (click)="deactivate(u)" title="Deactivate"><mat-icon>block</mat-icon></button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let r; columns: cols"></tr>
      </table>
    </div>
  </div>
  `,
})
export class UsersComponent {
  private api = inject(UserApi);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  items = signal<AppUser[]>([]);
  cols = ['username', 'name', 'role', 'active', 'actions'];

  ngOnInit() { this.load(); }
  load() { this.api.list().subscribe(v => this.items.set(v)); }

  openDialog(u?: AppUser) {
    this.dialog.open(UserDialogComponent, { data: u, width: '480px' })
      .afterClosed().subscribe(r => { if (r) this.load(); });
  }

  reset(u: AppUser) {
    const pw = prompt(`Set a new password for "${u.username}" (min 6 chars):`);
    if (!pw || pw.length < 6) return;
    this.api.resetPassword(u.id, pw).subscribe(() => this.snack.open('Password reset', 'OK', { duration: 3000 }));
  }

  deactivate(u: AppUser) {
    this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Deactivate user', message: `Deactivate "${u.username}"?`, danger: true, confirmText: 'Deactivate' },
    }).afterClosed().subscribe(ok => {
      if (ok) this.api.deactivate(u.id).subscribe(() => { this.snack.open('User deactivated', 'OK', { duration: 3000 }); this.load(); });
    });
  }
}
