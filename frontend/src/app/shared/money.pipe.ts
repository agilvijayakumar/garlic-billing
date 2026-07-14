import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'money', standalone: true })
export class MoneyPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    if (value === null || value === undefined || value === '') return '-';
    const n = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(n)) return '-';
    return '₹ ' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}

@Pipe({ name: 'qty', standalone: true })
export class QtyPipe implements PipeTransform {
  transform(value: number | string | null | undefined, unit: 'kg' | 'tonnes' = 'kg'): string {
    if (value === null || value === undefined || value === '') return '-';
    const n = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(n)) return '-';
    if (unit === 'tonnes') {
      return (n / 1000).toLocaleString('en-IN', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' t';
    }
    return n.toLocaleString('en-IN', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' kg';
  }
}
