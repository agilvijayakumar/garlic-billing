import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snack = inject(MatSnackBar);
  const auth = inject(AuthService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        auth.logout();
        snack.open('Session expired. Please log in again.', 'OK', { duration: 4000 });
      } else if (err.status === 403) {
        snack.open('You do not have permission to do that.', 'OK', { duration: 4000 });
      } else if (err.status >= 400) {
        const message = err.error?.message ?? err.message ?? 'Something went wrong';
        snack.open(message, 'OK', { duration: 4000 });
      }
      return throwError(() => err);
    })
  );
};
