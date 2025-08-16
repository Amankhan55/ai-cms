import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toasts = signal<Toast[]>([]);
  private nextId = 1;

  getToasts() {
    return this.toasts.asReadonly();
  }

  showSuccess(message: string, duration: number = 5000) {
    this.showToast(message, 'success', duration);
  }

  showError(message: string, duration: number = 7000) {
    this.showToast(message, 'error', duration);
  }

  showWarning(message: string, duration: number = 6000) {
    this.showToast(message, 'warning', duration);
  }

  showInfo(message: string, duration: number = 5000) {
    this.showToast(message, 'info', duration);
  }

  private showToast(message: string, type: Toast['type'], duration: number) {
    const toast: Toast = {
      id: `toast-${this.nextId++}`,
      message,
      type,
      duration,
      timestamp: new Date()
    };

    this.toasts.update(toasts => [...toasts, toast]);

    if (duration > 0) {
      setTimeout(() => {
        this.removeToast(toast.id);
      }, duration);
    }
  }

  removeToast(id: string) {
    this.toasts.update(toasts => toasts.filter(t => t.id !== id));
  }

  clearAll() {
    this.toasts.set([]);
  }
}
