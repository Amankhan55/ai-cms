import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 relative overflow-hidden transition-colors duration-300">
      <!-- Background Decorations -->
      <div class="absolute inset-0 overflow-hidden">
        <div class="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-indigo-400/10 dark:from-blue-500/5 dark:to-indigo-500/5 rounded-full blur-3xl"></div>
        <div class="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-indigo-400/10 to-purple-400/10 dark:from-indigo-500/5 dark:to-purple-500/5 rounded-full blur-3xl"></div>
      </div>

      <div class="relative z-10 h-screen flex items-center justify-center p-6">
        <div class="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          
          <!-- Left Side - Welcome Content -->
          <div class="text-center lg:text-left space-y-6">
            <!-- Logo and Brand -->
            <div class="space-y-4">
              <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-3xl shadow-2xl">
                <svg class="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div>
                <h1 class="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 dark:from-white dark:via-blue-200 dark:to-indigo-200 bg-clip-text text-transparent mb-3 transition-colors duration-300">
                  Join AI-CMS
                </h1>
                <h2 class="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                  Start Your Journey
                </h2>
                <p class="text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-md transition-colors duration-300">
                  Transform your content management with AI-powered insights
                </p>
              </div>
            </div>

            <!-- Platform Benefits -->
            <div class="space-y-4">
              <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-4 transition-colors duration-300">Key Benefits</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="flex items-start space-x-3 p-3 bg-white/80 dark:bg-gray-800/80 rounded-xl border border-white/30 dark:border-gray-700/30 shadow-lg transition-colors duration-300">
                  <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                    <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                    </svg>
                  </div>
                  <div>
                    <h4 class="font-bold text-gray-800 dark:text-white text-sm transition-colors duration-300">Free Trial</h4>
                    <p class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">14-day free trial</p>
                  </div>
                </div>
                
                <div class="flex items-start space-x-3 p-3 bg-white/80 dark:bg-gray-800/80 rounded-xl border border-white/30 dark:border-gray-700/30 shadow-lg transition-colors duration-300">
                  <div class="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                    <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"/>
                    </svg>
                  </div>
                  <div>
                    <h4 class="font-bold text-gray-800 dark:text-white text-sm transition-colors duration-300">Instant Setup</h4>
                    <p class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">Get started in 5 minutes</p>
                  </div>
                </div>
                
                <div class="flex items-start space-x-3 p-3 bg-white/80 dark:bg-gray-800/80 rounded-xl border border-white/30 dark:border-gray-700/30 shadow-lg transition-colors duration-300">
                  <div class="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                    <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <div>
                    <h4 class="font-bold text-gray-800 dark:text-white text-sm transition-colors duration-300">AI Training</h4>
                    <p class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">Free onboarding</p>
                  </div>
                </div>
                
                <div class="flex items-start space-x-3 p-3 bg-white/80 dark:bg-gray-800/80 rounded-xl border border-white/30 dark:border-gray-700/30 shadow-lg transition-colors duration-300">
                  <div class="w-8 h-8 bg-gradient-to-br from-pink-500 to-pink-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                    <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z"/>
                    </svg>
                  </div>
                  <div>
                    <h4 class="font-bold text-gray-800 dark:text-white text-sm transition-colors duration-300">24/7 Support</h4>
                    <p class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">Round-the-clock help</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Platform Stats -->
            <div class="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-4 text-white shadow-xl">
              <h3 class="text-lg font-bold mb-3">Join Thousands of Users</h3>
              <div class="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div class="text-xl font-bold">10K+</div>
                  <div class="text-xs text-blue-100">Active Users</div>
                </div>
                <div>
                  <div class="text-xl font-bold">50K+</div>
                  <div class="text-xs text-blue-100">Content Pieces</div>
                </div>
                <div>
                  <div class="text-xl font-bold">4.9★</div>
                  <div class="text-xs text-blue-100">User Rating</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Side - Registration Form -->
          <div class="flex justify-center">
            <div class="w-full max-w-md">
              <div class="bg-white/95 dark:bg-gray-800/95 rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-6 transition-colors duration-300">
                <div class="text-center mb-6">
                  <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2 transition-colors duration-300">Create Account</h2>
                  <p class="text-gray-600 dark:text-gray-300 text-sm transition-colors duration-300">Join the future of content management</p>
                </div>

                <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-5">
                  <!-- Name Fields -->
                  <div class="grid grid-cols-2 gap-4">
                    <div>
                      <label for="firstName" class="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 transition-colors duration-300">First Name</label>
                      <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                            <svg class="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
                            </svg>
                          </div>
                        </div>
                        <input
                          id="firstName"
                          type="text"
                          formControlName="firstName"
                          class="w-full pl-12 pr-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/90 dark:bg-gray-700/90"
                          placeholder="First name"
                        />
                      </div>
                    </div>
                    <div>
                      <label for="lastName" class="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 transition-colors duration-300">Last Name</label>
                      <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <div class="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                            <svg class="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
                            </svg>
                          </div>
                        </div>
                        <input
                          id="lastName"
                          type="text"
                          formControlName="lastName"
                          class="w-full pl-12 pr-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/90 dark:bg-gray-700/90"
                          placeholder="Last name"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- Email Field -->
                  <div>
                    <label for="email" class="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 transition-colors duration-300">Email Address</label>
                    <div class="relative">
                      <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <div class="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                          <svg class="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                            <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
                          </svg>
                        </div>
                      </div>
                      <input
                        id="email"
                        type="email"
                        formControlName="email"
                        class="block w-full pl-12 pr-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/90 dark:bg-gray-700/90"
                        placeholder="Enter your email address"
                      />
                    </div>
                  </div>

                  <!-- Password Fields -->
                  <div class="grid grid-cols-2 gap-4">
                    <div>
                      <label for="password" class="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 transition-colors duration-300">Password</label>
                      <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <div class="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-md">
                            <svg class="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/>
                            </svg>
                          </div>
                        </div>
                        <input
                          id="password"
                          [type]="showPassword ? 'text' : 'password'"
                          formControlName="password"
                          class="block w-full pl-12 pr-12 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/90 dark:bg-gray-700/90"
                          placeholder="Create password"
                        />
                        <button
                          type="button"
                          (click)="showPassword = !showPassword"
                          class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 dark:text-gray-300 hover:text-gray-600 dark:hover:text-gray-100 transition-colors duration-200"
                        >
                          <svg *ngIf="!showPassword" class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                          </svg>
                          <svg *ngIf="showPassword" class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div>
                      <label for="confirmPassword" class="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 transition-colors duration-300">Confirm Password</label>
                      <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <div class="w-8 h-8 bg-gradient-to-br from-pink-500 to-pink-600 rounded-lg flex items-center justify-center shadow-md">
                            <svg class="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                            </svg>
                          </div>
                        </div>
                        <input
                          id="confirmPassword"
                          type="password"
                          formControlName="confirmPassword"
                          class="w-full pl-12 pr-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/90 dark:bg-gray-700/90"
                          placeholder="Confirm password"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- Terms and Conditions -->
                  <div class="flex items-start space-x-3">
                    <input
                      id="agree-terms"
                      type="checkbox"
                      formControlName="agreeTerms"
                      class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded mt-1"
                    />
                    <div class="text-sm">
                      <label for="agree-terms" class="text-gray-700 dark:text-gray-200 transition-colors duration-300">
                        I agree to the 
                        <a href="#" class="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">Terms of Service</a>
                        and
                        <a href="#" class="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700">Privacy Policy</a>
                      </label>
                    </div>
                  </div>

                  <!-- Create Account Button -->
                  <div>
                    <button
                      type="submit"
                      [disabled]="registerForm.invalid || authService.isLoading()"
                      class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-lg font-bold rounded-2xl text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] shadow-xl hover:shadow-2xl"
                    >
                      @if (authService.isLoading()) {
                        <svg class="animate-spin -ml-1 mr-3 h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Creating account...
                      } @else {
                        Create Account
                      }
                    </button>
                  </div>

                  <!-- Divider -->
                  <div class="relative my-6">
                    <div class="absolute inset-0 flex items-center">
                      <div class="w-full border-t-2 border-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent"></div>
                    </div>
                    <div class="relative flex justify-center text-sm">
                      <span class="px-4 bg-white/95 dark:bg-gray-800/95 text-gray-500 dark:text-gray-400 font-medium transition-colors duration-300">Already have an account?</span>
                    </div>
                  </div>

                  <!-- Sign In Link -->
                  <div class="text-center">
                    <a
                      routerLink="/auth/login"
                      class="inline-flex items-center px-6 py-3 border-2 border-transparent text-base font-semibold rounded-2xl text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200 hover:scale-105"
                    >
                      Sign in to your account
                      <svg class="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
                      </svg>
                    </a>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-10">
        <p class="text-sm text-gray-600 dark:text-gray-300 font-medium bg-white/60 dark:bg-gray-800/60 px-4 py-2 rounded-full shadow-lg transition-colors duration-300">
          © 2024 AI-CMS. All rights reserved.
        </p>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  public authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  registerForm: FormGroup;
  showPassword = false;

  constructor() {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      agreeTerms: [false, [Validators.requiredTrue]]
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      const userData = this.registerForm.value;
      
      this.authService.register(userData).subscribe({
        next: (response) => {
          this.toastService.showSuccess('Account created successfully!');
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.toastService.showError(error.error?.error || 'Registration failed');
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  private markFormGroupTouched(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      control?.markAsTouched();
    });
  }
}
