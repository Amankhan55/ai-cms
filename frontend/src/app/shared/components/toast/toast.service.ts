import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  public toasts = signal<Toast[]>([]);

  showSuccess(message: string, duration: number = 5000): void {
    this.showToast(message, 'success', duration);
  }

  showError(message: string, duration: number = 7000): void {
    this.showToast(message, 'error', duration);
  }

  showWarning(message: string, duration: number = 5000): void {
    this.showToast(message, 'warning', duration);
  }

  showInfo(message: string, duration: number = 4000): void {
    this.showToast(message, 'info', duration);
  }

  private showToast(message: string, type: Toast['type'], duration: number): void {
    const toast: Toast = {
      id: this.generateId(),
      message,
      type,
      duration
    };

    this.toasts.update(toasts => [...toasts, toast]);

    if (duration > 0) {
      setTimeout(() => {
        this.removeToast(toast.id);
      }, duration);
    }
  }

  removeToast(id: string): void {
    this.toasts.update(toasts => toasts.filter(toast => toast.id !== id));
  }

  clearAll(): void {
    this.toasts.set([]);
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
