import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="fixed top-0 left-0 right-0 bg-white dark:bg-gray-900 shadow-lg border-b border-gray-100 dark:border-gray-700 z-50 transition-colors duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo and Brand -->
          <div class="flex items-center">
            <a routerLink="/dashboard" class="flex items-center space-x-3 group">
              <div class="w-10 h-10 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                </svg>
              </div>
              <div>
                <h1 class="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">AI-CMS</h1>
                <p class="text-xs text-gray-500 dark:text-gray-400">Content Management System</p>
              </div>
            </a>
          </div>

          <!-- Main Navigation -->
          <nav class="hidden md:flex items-center space-x-8">
            <a 
              routerLink="/dashboard" 
              routerLinkActive="text-blue-600 dark:text-blue-400" 
              class="text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors duration-200"
            >
              Dashboard
            </a>
            <a 
              routerLink="/content/list" 
              routerLinkActive="text-blue-600 dark:text-blue-400" 
              class="text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors duration-200"
            >
              Content
            </a>
            <a 
              routerLink="/analytics" 
              routerLinkActive="text-blue-600 dark:text-blue-400" 
              class="text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors duration-200"
            >
              Analytics
            </a>
            <a 
              routerLink="/user-management" 
              routerLinkActive="text-blue-600 dark:text-blue-400" 
              class="text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors duration-200"
            >
              Users
            </a>
          </nav>

          <!-- Right Side Actions -->
          <div class="flex items-center space-x-4">
            <!-- Theme Toggle -->
            <button
              (click)="toggleTheme()"
              class="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200 group"
              title="Toggle theme"
            >
              <span class="text-lg">{{ themeService.getThemeIcon() }}</span>
            </button>

            <!-- Search Bar -->
            <div class="relative hidden sm:block">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search content..."
                class="w-64 pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            <!-- Notifications -->
            <div class="relative">
              <button class="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200 relative">
                <svg class="h-6 w-6 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-5 5v-5zM4.19 4.47A3 3 0 016.28 3H12a3 3 0 013 3v1H6.28a3 3 0 00-2.09.47L2.5 5.5A2 2 0 004.19 4.47zM4.19 19.53A3 3 0 016.28 21H12a3 3 0 003-3v-1H6.28a3 3 0 00-2.09.47L2.5 18.5A2 2 0 004.19 19.53z"></path>
                </svg>
                <span class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">3</span>
              </button>
            </div>

            <!-- User Profile -->
            <div class="relative">
              <button
                (click)="toggleProfileDropdown()"
                class="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              >
                <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <span class="text-white text-sm font-bold">{{ getUserInitials() }}</span>
                </div>
                <div class="hidden sm:block text-left">
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ (authService.currentUser$ | async)?.firstName }} {{ (authService.currentUser$ | async)?.lastName }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400">{{ (authService.currentUser$ | async)?.role }}</p>
                </div>
                <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>

              <!-- Profile Dropdown -->
              @if (showProfileDropdown()) {
                <div class="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-50">
                  <a
                    routerLink="/profile"
                    class="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    Profile Settings
                  </a>
                  <a
                    routerLink="/settings"
                    class="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    Preferences
                  </a>
                  <hr class="my-2 border-gray-200 dark:border-gray-700">
                  <button
                    (click)="logout()"
                    class="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200"
                  >
                    Sign out
                  </button>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class HeaderComponent {
  public authService = inject(AuthService);
  public themeService = inject(ThemeService);
  
  showProfileDropdown = signal(false);

  toggleProfileDropdown(): void {
    this.showProfileDropdown.update(value => !value);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  getUserInitials(): string {
    const user = this.authService.currentUser$;
    if (user) {
      // For now, return a default since currentUser$ is an Observable
      return 'U';
    }
    return 'U';
  }

  logout(): void {
    this.authService.logout();
  }
}
