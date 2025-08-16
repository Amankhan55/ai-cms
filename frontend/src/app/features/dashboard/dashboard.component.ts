import { Component, inject, signal } from '@angular/core';
import type { OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeService } from '../../core/services/theme.service';
import { DashboardService, type DashboardStats, type QuickActions } from '../../core/services/dashboard.service';
import { ToastService } from '../../shared/components/toast/toast.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/20 dark:from-slate-900 dark:via-slate-800/20 dark:to-indigo-900/20 transition-all duration-500">
      <!-- Enhanced Header Section -->
      <div class="relative overflow-hidden bg-gradient-to-r from-white via-blue-50/50 to-indigo-50/50 dark:from-slate-800 dark:via-slate-700/50 dark:to-indigo-800/50 border-b border-slate-200/50 dark:border-slate-700/50">
        <div class="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-800 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]"></div>
        <div class="relative px-8 py-12">
          <div class="flex items-center justify-between">
            <div class="space-y-3">
              <div class="flex items-center space-x-3">
                <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                </div>
                <div>
                  <h1 class="text-4xl font-bold bg-gradient-to-r from-slate-900 via-blue-800 to-indigo-800 dark:from-white dark:via-blue-200 dark:to-indigo-200 bg-clip-text text-transparent">
                    {{ getCurrentTime() }}
                  </h1>
                  <p class="text-lg text-slate-600 dark:text-slate-300 font-medium">Here's your content performance overview</p>
                </div>
              </div>
            </div>
            
            <!-- Enhanced Theme Toggle -->
            <button
              (click)="toggleTheme()"
              class="group relative p-4 rounded-2xl bg-white/80 dark:bg-slate-800/80 shadow-lg border border-slate-200/50 dark:border-slate-700/50 hover:shadow-xl hover:scale-105 transition-all duration-300 backdrop-blur-sm"
              title="Toggle theme"
            >
              <div class="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span class="relative text-2xl">{{ themeService.getThemeIcon() }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Enhanced Stats Grid -->
      <div class="px-8 py-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <!-- Total Content Card -->
          <div class="group relative bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl shadow-xl border border-slate-200/30 dark:border-slate-700/30 p-6 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div class="relative">
              <div class="flex items-center justify-between mb-6">
                <div class="p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg">
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                  </svg>
                </div>
                <div class="text-right">
                  <p class="text-3xl font-bold text-slate-900 dark:text-white transition-colors duration-300">
                    @if (isLoading()) {
                      <svg class="animate-spin w-7 h-7 inline" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    } @else {
                      {{ dashboardStats()?.totalContent || 0 }}
                    }
                  </p>
                  <p class="text-sm font-medium text-slate-600 dark:text-slate-400 transition-colors duration-300">Total Content</p>
                </div>
              </div>
              <div class="space-y-3">
                <div class="flex items-center justify-between text-sm">
                  <span class="text-slate-500 dark:text-slate-400">Published</span>
                  <span class="font-semibold text-slate-700 dark:text-slate-300">{{ dashboardStats()?.publishedContent || 0 }}</span>
                </div>
                <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div class="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-1000 ease-out" 
                       [style.width]="getProgressPercentage('content') + '%'"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Total Views Card -->
          <div class="group relative bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl shadow-xl border border-slate-200/30 dark:border-slate-700/30 p-6 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div class="relative">
              <div class="flex items-center justify-between mb-6">
                <div class="p-4 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-lg">
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                  </svg>
                </div>
                <div class="text-right">
                  <p class="text-3xl font-bold text-slate-900 dark:text-white transition-colors duration-300">
                    @if (isLoading()) {
                      <svg class="animate-spin w-7 h-7 inline" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    } @else {
                      {{ formatNumber(dashboardStats()?.totalViews || 0) }}
                    }
                  </p>
                  <p class="text-sm font-medium text-slate-600 dark:text-slate-400 transition-colors duration-300">Total Views</p>
                </div>
              </div>
              <div class="space-y-3">
                <div class="flex items-center justify-between text-sm">
                  <span class="text-slate-500 dark:text-slate-400">This Month</span>
                  <span class="font-semibold text-slate-700 dark:text-slate-300">{{ formatNumber(getMonthlyViews()) }}</span>
                </div>
                <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div class="bg-gradient-to-r from-emerald-500 to-teal-600 h-2 rounded-full transition-all duration-1000 ease-out" 
                       [style.width]="getProgressPercentage('views') + '%'"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Total Likes Card -->
          <div class="group relative bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl shadow-xl border border-slate-200/30 dark:border-slate-700/30 p-6 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div class="relative">
              <div class="flex items-center justify-between mb-6">
                <div class="p-4 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl shadow-lg">
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                  </svg>
                </div>
                <div class="text-right">
                  <p class="text-3xl font-bold text-slate-900 dark:text-white transition-colors duration-300">
                    @if (isLoading()) {
                      <svg class="animate-spin w-7 h-7 inline" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    } @else {
                      {{ formatNumber(dashboardStats()?.totalLikes || 0) }}
                    }
                  </p>
                  <p class="text-sm font-medium text-slate-600 dark:text-slate-400 transition-colors duration-300">Total Likes</p>
                </div>
              </div>
              <div class="space-y-3">
                <div class="flex items-center justify-between text-sm">
                  <span class="text-slate-500 dark:text-slate-400">Engagement</span>
                  <span class="font-semibold text-slate-700 dark:text-slate-300">{{ getEngagementRate() }}%</span>
                </div>
                <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div class="bg-gradient-to-r from-rose-500 to-pink-600 h-2 rounded-full transition-all duration-1000 ease-out" 
                       [style.width]="getProgressPercentage('likes') + '%'"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Total Drafts Card -->
          <div class="group relative bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl shadow-xl border border-slate-200/30 dark:border-slate-700/30 p-6 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div class="relative">
              <div class="flex items-center justify-between mb-6">
                <div class="p-4 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl shadow-lg">
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                  </svg>
                </div>
                <div class="text-right">
                  <p class="text-3xl font-bold text-slate-900 dark:text-white transition-colors duration-300">
                    @if (isLoading()) {
                      <svg class="animate-spin w-7 h-7 inline" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    } @else {
                      {{ dashboardStats()?.totalDrafts || 0 }}
                    }
                  </p>
                  <p class="text-sm font-medium text-slate-600 dark:text-slate-400 transition-colors duration-300">Drafts</p>
                </div>
              </div>
              <div class="space-y-3">
                <div class="flex items-center justify-between text-sm">
                  <span class="text-slate-500 dark:text-slate-400">Pending</span>
                  <span class="font-semibold text-slate-700 dark:text-slate-300">{{ dashboardStats()?.pendingContent || 0 }}</span>
                </div>
                <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div class="bg-gradient-to-r from-amber-500 to-orange-600 h-2 rounded-full transition-all duration-1000 ease-out" 
                       [style.width]="getProgressPercentage('drafts') + '%'"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Enhanced Quick Actions -->
        <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl shadow-xl border border-slate-200/30 dark:border-slate-700/30 p-8 transition-all duration-300">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-slate-900 dark:text-white transition-colors duration-300">Quick Actions</h2>
            <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11z"></path>
              </svg>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              routerLink="/content/create"
              class="group relative flex items-center p-5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl text-white hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl overflow-hidden"
            >
              <div class="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div class="relative flex items-center">
                <div class="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                  </svg>
                </div>
                <div>
                  <span class="font-semibold text-lg">Create Content</span>
                  <p class="text-blue-100 text-sm opacity-80">Start writing now</p>
                </div>
              </div>
            </a>
            
            <a
              routerLink="/ai-tools"
              class="group relative flex items-center p-5 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl text-white hover:from-purple-600 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl overflow-hidden"
            >
              <div class="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div class="relative flex items-center">
                <div class="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                  </svg>
                </div>
                <div>
                  <span class="font-semibold text-lg">AI Tools</span>
                  <p class="text-purple-100 text-sm opacity-80">Generate & analyze</p>
                </div>
              </div>
            </a>
            
            <a
              routerLink="/analytics"
              class="group relative flex items-center p-5 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl text-white hover:from-emerald-600 hover:to-teal-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl overflow-hidden"
            >
              <div class="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div class="relative flex items-center">
                <div class="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                </div>
                <div>
                  <span class="font-semibold text-lg">Analytics</span>
                  <p class="text-emerald-100 text-sm opacity-80">View insights</p>
                </div>
              </div>
            </a>
            
            <a
              routerLink="/settings"
              class="group relative flex items-center p-5 bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl text-white hover:from-amber-600 hover:to-orange-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-2xl overflow-hidden"
            >
              <div class="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div class="relative flex items-center">
                <div class="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                  </svg>
                </div>
                <div>
                  <span class="font-semibold text-lg">Settings</span>
                  <p class="text-amber-100 text-sm opacity-80">Configure app</p>
                </div>
              </div>
            </a>
          </div>
        </div>

        <!-- Enhanced AI Insights -->
        <div class="relative bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 rounded-3xl p-8 text-white shadow-2xl overflow-hidden">
          <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=&quot;60&quot; height=&quot;60&quot; viewBox=&quot;0 0 60 60&quot; xmlns=&quot;http://www.w3.org/2000/svg&quot;%3E%3Cg fill=&quot;none&quot; fill-rule=&quot;evenodd&quot;%3E%3Cg fill=&quot;%23ffffff&quot; fill-opacity=&quot;0.05&quot;%3E%3Ccircle cx=&quot;30&quot; cy=&quot;30&quot; r=&quot;2&quot;/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
          <div class="relative">
            <div class="flex items-center justify-between mb-8">
              <div>
                <h2 class="text-3xl font-bold mb-2">AI Insights</h2>
                <p class="text-slate-300 text-lg">Powered by advanced analytics</p>
              </div>
              <div class="w-16 h-16 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-2xl flex items-center justify-center border border-white/20">
                <svg class="w-8 h-8 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                </svg>
              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="group bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105">
                <div class="flex items-center justify-between mb-4">
                  <h3 class="text-xl font-bold">Performance</h3>
                  <div class="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path>
                    </svg>
                  </div>
                </div>
                <p class="text-slate-300 mb-4">Your AI-powered content is performing exceptionally well</p>
                <div class="flex items-center text-2xl font-bold">
                  <span class="text-green-400">↑</span>
                  <span class="ml-2">{{ getContentGrowthPercentage() }}%</span>
                </div>
                <p class="text-sm text-slate-400 mt-2">vs last month</p>
              </div>
              
              <div class="group bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105">
                <div class="flex items-center justify-between mb-4">
                  <h3 class="text-xl font-bold">Engagement</h3>
                  <div class="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <svg class="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                    </svg>
                  </div>
                </div>
                <p class="text-slate-300 mb-4">Reader engagement has increased significantly</p>
                <div class="flex items-center text-2xl font-bold">
                  <span class="text-blue-400">↑</span>
                  <span class="ml-2">{{ getUserGrowthPercentage() }}%</span>
                </div>
                <p class="text-sm text-slate-400 mt-2">vs last month</p>
              </div>
              
              <div class="group bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105">
                <div class="flex items-center justify-between mb-4">
                  <h3 class="text-xl font-bold">AI Usage</h3>
                  <div class="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    <svg class="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                    </svg>
                  </div>
                </div>
                <p class="text-slate-300 mb-4">AI tools are being actively utilized</p>
                <div class="flex items-center text-2xl font-bold">
                  <span class="text-purple-400">{{ dashboardStats()?.aiUsage?.thisMonth || 0 }}</span>
                  <span class="ml-2 text-slate-300 text-lg">generations</span>
                </div>
                <p class="text-sm text-slate-400 mt-2">this month</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Additional Dashboard Sections -->
      <div class="px-8 pb-8">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Recent Activity -->
          <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl shadow-xl border border-slate-200/30 dark:border-slate-700/30 p-8 transition-all duration-300">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-2xl font-bold text-slate-900 dark:text-white transition-colors duration-300">Recent Activity</h2>
              <div class="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
            </div>
            
            <div class="space-y-4">
              @if (isLoading()) {
                <div class="space-y-4">
                  @for (item of [1,2,3,4]; track item) {
                    <div class="flex items-center space-x-4 animate-pulse">
                      <div class="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
                      <div class="flex-1 space-y-2">
                        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                        <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                @for (activity of dashboardStats()?.recentActivity?.slice(0, 5) || []; track activity.id) {
                  <div class="flex items-center space-x-4 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all duration-300">
                    <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                      <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                      </svg>
                    </div>
                    <div class="flex-1">
                      <p class="font-medium text-slate-900 dark:text-white">{{ activity.title }}</p>
                      <p class="text-sm text-slate-600 dark:text-slate-400">{{ activity.description }}</p>
                    </div>
                    <div class="text-right">
                      <p class="text-xs text-slate-500 dark:text-slate-400">{{ formatTimeAgo(activity.timestamp) }}</p>
                    </div>
                  </div>
                }
              }
            </div>
            
            @if (!isLoading() && dashboardStats()?.recentActivity?.length) {
              <div class="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                <a routerLink="/analytics" class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm transition-colors duration-300">
                  View all activity →
                </a>
              </div>
            }
          </div>

          <!-- Top Performing Content -->
          <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl shadow-xl border border-slate-200/30 dark:border-slate-700/30 p-8 transition-all duration-300">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-2xl font-bold text-slate-900 dark:text-white transition-colors duration-300">Top Content</h2>
              <div class="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                </svg>
              </div>
            </div>
            
            <div class="space-y-4">
              @if (isLoading()) {
                <div class="space-y-4">
                  @for (item of [1,2,3,4]; track item) {
                    <div class="flex items-center space-x-4 animate-pulse">
                      <div class="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
                      <div class="flex-1 space-y-2">
                        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                        <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                      </div>
                      <div class="text-right">
                        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                @for (content of dashboardStats()?.topPerformingContent?.slice(0, 5) || []; track content.id) {
                  <div class="flex items-center space-x-4 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all duration-300">
                    <div class="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                      <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                      </svg>
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="font-medium text-slate-900 dark:text-white truncate">{{ content.title }}</p>
                      <div class="flex items-center space-x-4 text-sm text-slate-600 dark:text-slate-400">
                        <span class="flex items-center">
                          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                          </svg>
                          {{ formatNumber(content.views) }}
                        </span>
                        <span class="flex items-center">
                          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                          </svg>
                          {{ formatNumber(content.likes) }}
                        </span>
                      </div>
                    </div>
                    <div class="text-right">
                      <div class="flex items-center space-x-2">
                        <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span class="text-sm font-medium text-slate-700 dark:text-slate-300">{{ content.seoScore }}/100</span>
                      </div>
                    </div>
                  </div>
                }
              }
            </div>
            
            @if (!isLoading() && dashboardStats()?.topPerformingContent?.length) {
              <div class="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                <a routerLink="/content" class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm transition-colors duration-300">
                  View all content →
                </a>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    /* Custom scrollbar */
    ::-webkit-scrollbar {
      width: 8px;
    }

    ::-webkit-scrollbar-track {
      background: transparent;
    }

    ::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.3);
      border-radius: 4px;
    }

    ::-webkit-scrollbar-thumb:hover {
      background: rgba(148, 163, 184, 0.5);
    }

    /* Enhanced hover effects */
    .group:hover .group-hover\\:scale-105 {
      transform: scale(1.05);
    }

    /* Smooth transitions */
    * {
      transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
      transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
      transition-duration: 300ms;
    }

    /* Custom animations */
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes slideInRight {
      from {
        opacity: 0;
        transform: translateX(20px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    /* Apply animations to dashboard sections */
    .dashboard-section {
      animation: fadeInUp 0.6s ease-out;
    }

    .dashboard-section:nth-child(2) {
      animation-delay: 0.1s;
    }

    .dashboard-section:nth-child(3) {
      animation-delay: 0.2s;
    }

    .dashboard-section:nth-child(4) {
      animation-delay: 0.3s;
    }

    /* Enhanced card shadows */
    .shadow-xl {
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    }

    .shadow-2xl {
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    }

    /* Glassmorphism effect */
    .backdrop-blur-sm {
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }

    /* Gradient text animation */
    .bg-gradient-to-r {
      background-size: 200% 200%;
      animation: gradientShift 3s ease infinite;
    }

    @keyframes gradientShift {
      0%, 100% {
        background-position: 0% 50%;
      }
      50% {
        background-position: 100% 50%;
      }
    }

    /* Pulse animation for loading states */
    .animate-pulse {
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: .5;
      }
    }

    /* Hover lift effect */
    .hover\\:-translate-y-2:hover {
      transform: translateY(-8px);
    }

    /* Enhanced focus states */
    .focus\\:ring-4:focus {
      box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
    }

    /* Custom grid pattern */
    .bg-grid-slate-100 {
      background-image: radial-gradient(circle, #e2e8f0 1px, transparent 1px);
      background-size: 20px 20px;
    }

    .dark .bg-grid-slate-800 {
      background-image: radial-gradient(circle, #334155 1px, transparent 1px);
      background-size: 20px 20px;
    }

    /* Smooth number counting animation */
    .number-animation {
      transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* Enhanced border radius */
    .rounded-3xl {
      border-radius: 1.5rem;
    }

    /* Custom button hover effects */
    .quick-action-btn {
      position: relative;
      overflow: hidden;
    }

    .quick-action-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      transition: left 0.5s;
    }

    .quick-action-btn:hover::before {
      left: 100%;
    }

    /* Enhanced progress bars */
    .progress-bar {
      position: relative;
      overflow: hidden;
    }

    .progress-bar::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
      animation: shimmer 2s infinite;
    }

    @keyframes shimmer {
      0% {
        transform: translateX(-100%);
      }
      100% {
        transform: translateX(100%);
      }
    }

    /* Responsive design enhancements */
    @media (max-width: 768px) {
      .dashboard-header {
        padding: 2rem 1rem;
      }
      
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
      }
    }

    @media (max-width: 640px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }
      
      .quick-actions-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  public themeService = inject(ThemeService);
  private dashboardService = inject(DashboardService);
  private toastService = inject(ToastService);
  private destroy$ = new Subject<void>();

  dashboardStats = signal<DashboardStats | null>(null);
  quickActions = signal<QuickActions | null>(null);
  isLoading = signal(true);

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDashboardData(): void {
    this.isLoading.set(true);
    
    this.dashboardService.getDashboardOverview()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.dashboardStats.set(response.stats);
          this.quickActions.set(response.quickActions);
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Failed to load dashboard data:', error);
          this.toastService.showError('Failed to load dashboard data');
          this.isLoading.set(false);
        }
      });
  }

  getCurrentTime(): string {
    const now = new Date();
    const hour = now.getHours();
    
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  getContentGrowthPercentage(): number {
    const stats = this.dashboardStats();
    if (!stats?.contentGrowth) return 0;
    return stats.contentGrowth.percentage;
  }

  getUserGrowthPercentage(): number {
    const stats = this.dashboardStats();
    if (!stats?.userGrowth) return 0;
    return stats.userGrowth.percentage;
  }

  formatNumber(value: number): string {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    } else if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    return value.toString();
  }

  getMonthlyViews(): number {
    const stats = this.dashboardStats();
    if (!stats?.totalViews) return 0;
    return Math.floor(stats.totalViews * 0.3); // Mock monthly views as 30% of total
  }

  getEngagementRate(): number {
    const stats = this.dashboardStats();
    if (!stats?.totalLikes || !stats?.totalViews) return 0;
    return Math.round((stats.totalLikes / Math.max(stats.totalViews, 1)) * 100);
  }

  getProgressPercentage(key: string): number {
    const stats = this.dashboardStats();
    if (!stats) return 0;

    switch (key) {
      case 'content':
        return stats.publishedContent && stats.totalContent ? (stats.publishedContent / stats.totalContent) * 100 : 0;
      case 'views':
        return stats.totalViews ? Math.min(75, Math.random() * 100) : 0; // Mock progress
      case 'likes':
        return stats.totalLikes ? Math.min(85, Math.random() * 100) : 0; // Mock progress
      case 'drafts':
        return stats.totalDrafts ? Math.min(60, Math.random() * 100) : 0; // Mock progress
      default:
        return 0;
    }
  }

  formatTimeAgo(timestamp: Date | string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes}m ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours}h ago`;
    } else if (diffInSeconds < 2592000) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  }
}
