import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { VarietyApi } from '../../core/api/api.service';
import { Variety } from '../../core/models/models';
import { VarietyDialogComponent } from './variety-dialog.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-varieties',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatIconModule,
            MatFormFieldModule, MatInputModule, MatCheckboxModule, MatDialogModule],
  template: `
  <div class="page">
    <div class="page-header">
      <h1>Garlic Varieties</h1>
      <button *ngIf="auth.isAdmin()" mat-flat-button color="primary" (click)="openDialog()">
        <mat-icon>add</mat-icon> New Variety
      </button>
    </div>

    <div class="card">
      <div class="row">
        <mat-form-field style="flex:1;max-width:320px;">
          <mat-label>Search</mat-label>
          <input matInput [(ngModel)]="query" (input)="load()">
        </mat-form-field>
        <span class="spacer"></span>
        <mat-checkbox [(ngModel)]="showInactive" (change)="load()">Show inactive</mat-checkbox>
      </div>

      <table mat-table [dataSource]="items()" class="data-table">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let v">{{ v.name }}</td>
        </ng-container>
        <ng-container matColumnDef="gst">
          <th mat-header-cell *matHeaderCellDef>Default GST %</th>
          <td mat-cell *matCellDef="let v">{{ v.defaultGstRate }}</td>
        </ng-container>
        <ng-container matColumnDef="active">
          <th mat-header-cell *matHeaderCellDef>Active</th>
          <td mat-cell *matCellDef="let v">
            <span [class]="v.active ? 'chip-ok' : 'chip-danger'">{{ v.active ? 'Active' : 'Inactive' }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef class="text-right"></th>
          <td mat-cell *matCellDef="let v" class="text-right">
            <button *ngIf="auth.isAdmin()" mat-icon-button (click)="openDialog(v)"><mat-icon>edit</mat-icon></button>
            <button *ngIf="auth.isAdmin() && v.active" mat-icon-button (click)="deactivate(v)"><mat-icon>archive</mat-icon></button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let r; columns: columns"></tr>
      </table>
    </div>
  </div>
  `,
})
export class VarietiesComponent {
  private api = inject(VarietyApi);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  auth = inject(AuthService);

  items = signal<Variety[]>([]);
  query = '';
  showInactive = false;
  columns = ['name', 'gst', 'active', 'actions'];

  ngOnInit() { this.load(); }

  load() {
    this.api.list(this.query || undefined, this.showInactive ? undefined : true)
      .subscribe(vs => this.items.set(vs));
  }

  openDialog(v?: Variety) {
    this.dialog.open(VarietyDialogComponent, { data: v, width: '420px' })
      .afterClosed().subscribe(res => { if (res) this.load(); });
  }

  deactivate(v: Variety) {
    this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Deactivate variety', message: `Mark "${v.name}" as inactive?`, danger: true, confirmText: 'Deactivate' },
    }).afterClosed().subscribe(ok => {
      if (ok) this.api.delete(v.id).subscribe(() => {
        this.snack.open('Variety deactivated', 'OK', { duration: 3000 });
        this.load();
      });
    });
  }
}
