import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ConfirmationModalConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmButtonClass?: string;
  cancelButtonClass?: string;
  showInput?: boolean;
  inputLabel?: string;
  inputPlaceholder?: string;
  inputType?: 'text' | 'password' | 'email';
  inputValue?: string;
  required?: boolean;
}

@Component({
  selector: 'app-confirmation-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div 
      *ngIf="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-all duration-300"
      (click)="onBackdropClick($event)"
    >
      <div 
        class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-w-md w-full mx-4 transform transition-all duration-300 scale-100"
        (click)="$event.stopPropagation()"
      >
        <!-- Header -->
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
            {{ config.title }}
          </h3>
        </div>

        <!-- Body -->
        <div class="px-6 py-4">
          <p class="text-gray-600 dark:text-gray-300 mb-4">
            {{ config.message }}
          </p>
          
          <!-- Input field if needed -->
          <div *ngIf="config.showInput" class="mb-4">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {{ config.inputLabel }}
            </label>
            <input
              [type]="config.inputType || 'text'"
              [placeholder]="config.inputPlaceholder || ''"
              [value]="inputValue"
              (input)="onInputChange($event)"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              [class.border-red-500]="config.required && !inputValue"
            />
            <p *ngIf="config.required && !inputValue" class="text-red-500 text-sm mt-1">
              This field is required
            </p>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
          <button
            (click)="onCancel()"
            [class]="config.cancelButtonClass || 'px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200'"
          >
            {{ config.cancelText || 'Cancel' }}
          </button>
          <button
            (click)="onConfirm()"
            [disabled]="config.required && !inputValue"
            [class]="config.confirmButtonClass || 'px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors duration-200 disabled:cursor-not-allowed'"
          >
            {{ config.confirmText || 'Confirm' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class ConfirmationModalComponent {
  @Input() isOpen = false;
  @Input() config: ConfirmationModalConfig = {
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?'
  };
  
  @Output() confirm = new EventEmitter<string | null>();
  @Output() cancel = new EventEmitter<void>();

  inputValue = '';

  ngOnInit() {
    this.inputValue = this.config.inputValue || '';
  }

  onConfirm() {
    if (this.config.showInput) {
      this.confirm.emit(this.inputValue);
    } else {
      this.confirm.emit(null);
    }
  }

  onCancel() {
    this.cancel.emit();
  }

  onBackdropClick(event: Event) {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }

  onInputChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.inputValue = target.value;
  }
}
