import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-gradient-to-b from-blue-600 via-indigo-600 to-purple-600 shadow-2xl overflow-y-auto transition-all duration-300">
      <!-- Header -->
      <div class="p-6 border-b border-white/20">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
          </div>
          <div>
            <h2 class="text-lg font-bold text-white">Navigation</h2>
            <p class="text-xs text-blue-100">Quick access menu</p>
          </div>
        </div>
      </div>

      <!-- Navigation Links -->
      <nav class="p-4 space-y-2">
        <!-- Dashboard -->
        <a
          routerLink="/dashboard"
          routerLinkActive="bg-white/20 text-white shadow-lg"
          class="flex items-center space-x-3 px-4 py-3 text-blue-100 hover:bg-white/10 hover:text-white rounded-xl transition-all duration-200 group"
        >
          <div class="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors duration-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2 2z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5a2 2 0 012-2h4a2 2 0 012 2v6H8V5z"></path>
            </svg>
          </div>
          <span class="font-medium">Dashboard</span>
        </a>

        <!-- Content Management -->
        <div class="space-y-2">
          <div class="px-4 py-2">
            <h3 class="text-xs font-semibold text-blue-200 uppercase tracking-wider">Content</h3>
          </div>
          
          <a
            routerLink="/content/list"
            routerLinkActive="bg-white/20 text-white shadow-lg"
            class="flex items-center space-x-3 px-4 py-3 text-blue-100 hover:bg-white/10 hover:text-white rounded-xl transition-all duration-200 group ml-4"
          >
            <div class="w-6 h-6 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors duration-200">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
              </svg>
            </div>
            <span class="font-medium">All Content</span>
          </a>

          <a
            routerLink="/content/create"
            routerLinkActive="bg-white/20 text-white shadow-lg"
            class="flex items-center space-x-3 px-4 py-3 text-blue-100 hover:bg-white/10 hover:text-white rounded-xl transition-all duration-200 group ml-4"
          >
            <div class="w-6 h-6 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors duration-200">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
              </svg>
            </div>
            <span class="font-medium">Create New</span>
          </a>
        </div>

        <!-- AI Tools -->
        <div class="space-y-2">
          <div class="px-4 py-2">
            <h3 class="text-xs font-semibold text-blue-200 uppercase tracking-wider">AI Tools</h3>
          </div>
          
          <a
            routerLink="/ai-tools"
            routerLinkActive="bg-white/20 text-white shadow-lg"
            class="flex items-center space-x-3 px-4 py-3 text-blue-100 hover:bg-white/10 hover:text-white rounded-xl transition-all duration-200 group ml-4"
          >
            <div class="w-6 h-6 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors duration-200">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
              </svg>
            </div>
            <span class="font-medium">AI Tools</span>
          </a>
        </div>

        <!-- Analytics -->
        <a
          routerLink="/analytics"
          routerLinkActive="bg-white/20 text-white shadow-lg"
          class="flex items-center space-x-3 px-4 py-3 text-blue-100 hover:bg-white/10 hover:text-white rounded-xl transition-all duration-200 group"
        >
          <div class="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors duration-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
            </svg>
          </div>
          <span class="font-medium">Analytics</span>
        </a>

        <!-- User Management -->
        @if (authService.isAdmin()) {
          <a
            routerLink="/user-management"
            routerLinkActive="bg-white/20 text-white shadow-lg"
            class="flex items-center space-x-3 px-4 py-3 text-blue-100 hover:bg-white/10 hover:text-white rounded-xl transition-all duration-200 group"
          >
            <div class="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors duration-200">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
              </svg>
            </div>
            <span class="font-medium">User Management</span>
          </a>
        }

        <!-- Settings -->
        <a
          routerLink="/settings"
          routerLinkActive="bg-white/20 text-white shadow-lg"
          class="flex items-center space-x-3 px-4 py-3 text-blue-100 hover:bg-white/10 hover:text-white rounded-xl transition-all duration-200 group"
        >
          <div class="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors duration-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
            </svg>
          </div>
          <span class="font-medium">Settings</span>
        </a>
      </nav>

      <!-- Quick Stats -->
      <div class="p-4 mt-6">
        <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
          <h3 class="text-sm font-semibold text-white mb-3">Quick Stats</h3>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs text-blue-100">Content</span>
              <span class="text-sm font-bold text-white">24</span>
            </div>
            <div class="w-full bg-white/20 rounded-full h-2">
              <div class="bg-white h-2 rounded-full" style="width: 75%"></div>
            </div>
            
            <div class="flex items-center justify-between">
              <span class="text-xs text-blue-100">Views</span>
              <span class="text-sm font-bold text-white">1.2K</span>
            </div>
            <div class="w-full bg-white/20 rounded-full h-2">
              <div class="bg-white h-2 rounded-full" style="width: 60%"></div>
            </div>
            
            <div class="flex items-center justify-between">
              <span class="text-xs text-blue-100">Engagement</span>
              <span class="text-sm font-bold text-white">89%</span>
            </div>
            <div class="w-full bg-white/20 rounded-full h-2">
              <div class="bg-white h-2 rounded-full" style="width: 89%"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- User Profile -->
      <div class="p-4 mt-auto">
        <div class="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <span class="text-white font-bold text-sm">{{ getUserInitials() }}</span>
            </div>
            <div class="flex-1">
              <p class="text-sm font-semibold text-white">{{ (authService.currentUser$ | async)?.firstName }} {{ (authService.currentUser$ | async)?.lastName }}</p>
              <p class="text-xs text-blue-100">{{ (authService.currentUser$ | async)?.role }}</p>
            </div>
            <div class="w-3 h-3 bg-green-400 rounded-full"></div>
          </div>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class SidebarComponent {
  public authService = inject(AuthService);

  getUserInitials(): string {
    const user = this.authService.currentUser$;
    if (user) {
      // For now, return a default since currentUser$ is an Observable
      return 'U';
    }
    return 'U';
  }
}
