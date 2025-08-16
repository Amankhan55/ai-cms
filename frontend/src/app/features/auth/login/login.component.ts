import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  template: `
    <div class="h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 relative overflow-hidden transition-colors duration-300">
      <!-- Background Decorations -->
      <div class="absolute inset-0 overflow-hidden">
        <div class="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 dark:from-blue-500/10 dark:to-purple-500/10 rounded-full blur-3xl"></div>
        <div class="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-indigo-400/20 to-blue-400/20 dark:from-indigo-500/10 dark:to-blue-500/10 rounded-full blur-3xl"></div>
        <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-purple-400/10 to-pink-400/10 dark:from-purple-500/5 dark:to-pink-500/5 rounded-full blur-3xl"></div>
      </div>

      <!-- Floating Elements -->
      <div class="absolute inset-0 pointer-events-none">
        <div class="absolute top-20 left-20 w-4 h-4 bg-blue-400 dark:bg-blue-500 rounded-full animate-bounce" style="animation-delay: 0s;"></div>
        <div class="absolute top-40 right-32 w-3 h-3 bg-purple-400 dark:bg-purple-500 rounded-full animate-bounce" style="animation-delay: 0.5s;"></div>
        <div class="absolute bottom-32 left-32 w-5 h-5 bg-indigo-400 dark:bg-indigo-500 rounded-full animate-bounce" style="animation-delay: 1s;"></div>
        <div class="absolute bottom-20 right-20 w-2 h-2 bg-pink-400 dark:bg-pink-500 rounded-full animate-bounce" style="animation-delay: 1.5s;"></div>
      </div>

      <div class="relative z-10 h-screen flex items-center justify-center p-6">
        <div class="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          
          <!-- Left Side - Welcome Content -->
          <div class="text-center lg:text-left space-y-6">
            <!-- Logo and Brand -->
            <div class="space-y-4">
              <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 rounded-3xl shadow-2xl">
                <svg class="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div>
                <h1 class="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-3 transition-colors duration-300">
                  Welcome Back
                </h1>
                <h2 class="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                  AI-CMS Platform
                </h2>
                <p class="text-lg text-gray-600 dark:text-gray-300 leading-relaxed transition-colors duration-300">
                  Your intelligent content management companion
                </p>
              </div>
            </div>

            <!-- Feature Highlights -->
            <div class="space-y-4">
              <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-3 transition-colors duration-300">Why Choose AI-CMS?</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="flex items-start space-x-3 p-3 bg-white/60 dark:bg-gray-800/60 rounded-xl border border-white/20 dark:border-gray-700/20 transition-colors duration-300">
                  <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                    </svg>
                  </div>
                  <div>
                    <h4 class="font-semibold text-gray-800 dark:text-white text-sm transition-colors duration-300">AI-Powered Insights</h4>
                    <p class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">Get intelligent content recommendations</p>
                  </div>
                </div>
                
                <div class="flex items-start space-x-3 p-3 bg-white/60 dark:bg-gray-800/60 rounded-xl border border-white/20 dark:border-gray-700/20 transition-colors duration-300">
                  <div class="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                    </svg>
                  </div>
                  <div>
                    <h4 class="font-semibold text-gray-800 dark:text-white text-sm transition-colors duration-300">Lightning Fast</h4>
                    <p class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">Optimized performance</p>
                  </div>
                </div>
                
                <div class="flex items-start space-x-3 p-3 bg-white/60 dark:bg-gray-800/60 rounded-xl border border-white/20 dark:border-gray-700/20 transition-colors duration-300">
                  <div class="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h6a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                    </svg>
                  </div>
                  <div>
                    <h4 class="font-semibold text-gray-800 dark:text-white text-sm transition-colors duration-300">Analytics Dashboard</h4>
                    <p class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">Track performance</p>
                  </div>
                </div>
                
                <div class="flex items-start space-x-3 p-3 bg-white/60 dark:bg-gray-800/60 rounded-xl border border-white/20 dark:border-gray-700/20 transition-colors duration-300">
                  <div class="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm0 0V9a2 2 0 012-2h6a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                    </svg>
                  </div>
                  <div>
                    <h4 class="font-semibold text-gray-800 dark:text-white text-sm transition-colors duration-300">Team Collaboration</h4>
                    <p class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">Work together seamlessly</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Stats Section -->
            <div class="bg-white/60 dark:bg-gray-800/60 rounded-2xl p-4 border border-white/20 dark:border-gray-700/20 transition-colors duration-300">
              <h3 class="text-lg font-bold text-gray-800 dark:text-white mb-3 transition-colors duration-300">Platform Statistics</h3>
              <div class="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div class="text-xl font-bold text-blue-600">10K+</div>
                  <div class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">Active Users</div>
                </div>
                <div>
                  <div class="text-xl font-bold text-purple-600">50K+</div>
                  <div class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">Content Pieces</div>
                </div>
                <div>
                  <div class="text-xl font-bold text-indigo-600">99.9%</div>
                  <div class="text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300">Uptime</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Side - Login Form -->
          <div class="flex justify-center">
            <div class="w-full max-w-md">
              <div class="bg-white/90 dark:bg-gray-800/90 rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
                <div class="text-center mb-6">
                  <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2 transition-colors duration-300">Sign In</h2>
                  <p class="text-gray-600 dark:text-gray-300 text-sm transition-colors duration-300">Access your AI-powered content dashboard</p>
                </div>

                <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5">
                  <!-- Email Input -->
                  <div>
                    <label for="email" class="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 transition-colors duration-300">Email Address</label>
                    <div class="relative">
                      <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <div class="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                          <span class="text-white text-lg font-bold">&#64;</span>
                        </div>
                      </div>
                      <input
                        id="email"
                        type="email"
                        formControlName="email"
                        class="block w-full pl-14 pr-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70"
                        placeholder="Enter your email address"
                      />
                    </div>
                  </div>

                  <!-- Password Input -->
                  <div>
                    <label for="password" class="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 transition-colors duration-300">Password</label>
                    <div class="relative">
                      <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <div class="w-7 h-7 bg-purple-600 rounded-lg flex items-center justify-center shadow-md">
                          <span class="text-white text-lg font-bold">🔒</span>
                        </div>
                      </div>
                      <input
                        id="password"
                        [type]="showPassword ? 'text' : 'password'"
                        formControlName="password"
                        class="block w-full pl-14 pr-12 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70"
                        placeholder="Enter your password"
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

                  <!-- Remember Me & Forgot Password -->
                  <div class="flex items-center justify-between">
                    <div class="flex items-center">
                      <input
                        id="remember-me"
                        type="checkbox"
                        formControlName="rememberMe"
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded"
                      />
                      <label for="remember-me" class="ml-3 block text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors duration-300">
                        Remember me
                      </label>
                    </div>
                    <div class="text-sm">
                      <a href="#" class="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200">
                        Forgot password?
                      </a>
                    </div>
                  </div>

                  <!-- Sign In Button -->
                  <div>
                    <button
                      type="submit"
                      [disabled]="loginForm.invalid || authService.isLoading()"
                      class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-lg font-bold rounded-2xl text-white bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] shadow-xl hover:shadow-2xl"
                    >
                      @if (authService.isLoading()) {
                        <svg class="animate-spin -ml-1 mr-3 h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Signing in...
                      } @else {
                        Sign In
                      }
                    </button>
                  </div>

                  <!-- Divider -->
                  <div class="relative my-6">
                    <div class="absolute inset-0 flex items-center">
                      <div class="w-full border-t-2 border-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent"></div>
                    </div>
                    <div class="relative flex justify-center text-sm">
                      <span class="px-4 bg-white/90 dark:bg-gray-800/90 text-gray-500 dark:text-gray-400 font-medium transition-colors duration-300">Don't have an account?</span>
                    </div>
                  </div>

                  <!-- Create Account Link -->
                  <div class="text-center">
                    <a
                      routerLink="/auth/register"
                      class="inline-flex items-center px-6 py-3 border-2 border-transparent text-base font-semibold rounded-2xl text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200 hover:scale-105"
                    >
                      Create an account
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
export class LoginComponent {
  private fb = inject(FormBuilder);
  public authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  loginForm: FormGroup;
  showPassword = false;

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      rememberMe: [false]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      const credentials = this.loginForm.value;
      
      this.authService.login(credentials).subscribe({
        next: (response) => {
          this.toastService.showSuccess('Login successful!');
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.toastService.showError(error.error?.error || 'Login failed');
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
    const field = this.loginForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });
  }
}
