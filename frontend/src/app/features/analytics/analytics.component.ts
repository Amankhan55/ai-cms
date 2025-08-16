import { Component, inject, signal, type OnInit, type OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../core/services/theme.service';
import { AnalyticsService, type AnalyticsData, type ContentAnalytics } from '../../core/services/analytics.service';
import { ToastService } from '../../shared/components/toast/toast.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-8 bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-900 dark:via-gray-800/30 dark:to-gray-700/30 min-h-screen transition-colors duration-300">
      <!-- Header -->
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-3 transition-colors duration-300">
            Analytics Dashboard
          </h1>
          <p class="text-lg text-gray-600 dark:text-gray-300 transition-colors duration-300">Monitor your content performance and audience engagement</p>
        </div>
        
        <!-- Theme Toggle Button -->
        <button
          (click)="toggleTheme()"
          class="p-3 rounded-xl bg-white/80 dark:bg-gray-800/80 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 group"
          title="Toggle theme"
        >
          <span class="text-2xl">{{ themeService.getThemeIcon() }}</span>
        </button>
      </div>

      <!-- Time Range Selector -->
      <div class="mb-6 flex justify-center">
        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 p-2 transition-colors duration-300">
          <div class="flex space-x-1">
            @for (range of timeRanges; track range.value) {
              <button
                (click)="selectTimeRange(range.value)"
                [class]="selectedTimeRange() === range.value ? 
                  'px-4 py-2 bg-blue-600 text-white rounded-lg font-medium transition-all duration-200' : 
                  'px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-lg font-medium transition-all duration-200'"
              >
                {{ range.label }}
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Key Metrics Cards -->
      @if (isLoading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          @for (item of [1, 2, 3, 4]; track item) {
            <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 animate-pulse">
              <div class="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
              <div class="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
            </div>
          }
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <!-- Total Views -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
            <div class="flex items-center justify-between mb-4">
              <div class="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                </svg>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ analyticsData()?.totalViews || 0 }}</p>
                <p class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Total Views</p>
              </div>
            </div>
            <div class="flex items-center text-green-600 dark:text-green-400 text-sm font-semibold">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
              </svg>
              +12.5% from last month
            </div>
          </div>

          <!-- Total Likes -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
            <div class="flex items-center justify-between mb-4">
              <div class="p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-xl">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                </svg>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ analyticsData()?.totalLikes || 0 }}</p>
                <p class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Total Likes</p>
              </div>
            </div>
            <div class="flex items-center text-green-600 dark:text-green-400 text-sm font-semibold">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
              </svg>
              +8.2% from last month
            </div>
          </div>

          <!-- Avg. Time on Page -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
            <div class="flex items-center justify-between mb-4">
              <div class="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ formatTime(analyticsData()?.avgTimeOnPage || 0) }}</p>
                <p class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Avg. Time on Page</p>
              </div>
            </div>
            <div class="flex items-center text-green-600 dark:text-green-400 text-sm font-semibold">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
              </svg>
              +5.7% from last month
            </div>
          </div>

          <!-- Bounce Rate -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
            <div class="flex items-center justify-between mb-4">
              <div class="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11z"></path>
                </svg>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ (analyticsData()?.bounceRate || 0).toFixed(1) }}%</p>
                <p class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Bounce Rate</p>
              </div>
            </div>
            <div class="flex items-center text-red-600 dark:text-red-400 text-sm font-semibold">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"></path>
              </svg>
              -2.1% from last month
            </div>
          </div>
        </div>
      }

      <!-- Content Performance -->
      @if (isLoading()) {
        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 mb-8 animate-pulse">
          <div class="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
          <div class="space-y-3">
            @for (item of [1, 2, 3]; track item) {
              <div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
            }
          </div>
        </div>
      } @else {
        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 mb-8 transition-colors duration-300">
          <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6 transition-colors duration-300">Top Performing Content</h2>
          <div class="space-y-4">
            @for (content of analyticsData()?.topContent?.slice(0, 5) || []; track content.id) {
              <div class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl transition-colors duration-300">
                <div class="flex-1">
                  <h3 class="font-semibold text-gray-900 dark:text-white transition-colors duration-300">{{ content.title }}</h3>
                  <div class="flex items-center space-x-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                    <span>{{ content.views }} views</span>
                    <span>{{ content.likes }} likes</span>
                    <span>{{ content.shares }} shares</span>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-lg font-bold text-blue-600 dark:text-blue-400">{{ content.views }}</div>
                  <div class="text-sm text-gray-500 dark:text-gray-400">Views</div>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Traffic Sources -->
      @if (isLoading()) {
        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 animate-pulse">
          <div class="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
          <div class="space-y-3">
            @for (item of [1, 2, 3, 4]; track item) {
              <div class="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
            }
          </div>
        </div>
      } @else {
        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
          <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-6 transition-colors duration-300">Traffic Sources</h2>
          <div class="space-y-4">
            @for (source of analyticsData()?.trafficSources || []; track source.source) {
              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <div class="w-4 h-4 rounded-full mr-3" [style.background-color]="getSourceColor(source.source)"></div>
                  <span class="font-medium text-gray-900 dark:text-white transition-colors duration-300">{{ source.source }}</span>
                </div>
                <div class="flex items-center space-x-4">
                  <span class="text-gray-600 dark:text-gray-400">{{ source.visits }} visits</span>
                  <span class="text-sm text-gray-500 dark:text-gray-400">{{ source.percentage }}%</span>
                </div>
              </div>
              <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div class="h-2 rounded-full transition-all duration-500" 
                     [style.background-color]="getSourceColor(source.source)"
                     [style.width]="source.percentage + '%'">
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AnalyticsComponent implements OnInit, OnDestroy {
  public themeService = inject(ThemeService);
  private analyticsService = inject(AnalyticsService);
  private toastService = inject(ToastService);
  private destroy$ = new Subject<void>();

  analyticsData = signal<AnalyticsData | null>(null);
  isLoading = signal(true);
  selectedTimeRange = signal('30d');

  timeRanges = [
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' },
    { value: '1y', label: '1 Year' }
  ];

  ngOnInit(): void {
    this.loadAnalytics();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAnalytics(): void {
    this.isLoading.set(true);
    
    this.analyticsService.getDashboardAnalytics(this.selectedTimeRange())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.analyticsData.set(response.data as AnalyticsData);
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Failed to load analytics:', error);
          this.toastService.showError('Failed to load analytics data');
          this.isLoading.set(false);
        }
      });
  }

  selectTimeRange(range: string): void {
    this.selectedTimeRange.set(range);
    this.loadAnalytics();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  formatTime(seconds: number): string {
    if (seconds < 60) {
      return `${seconds}s`;
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  }

  getSourceColor(source: string): string {
    const colors: { [key: string]: string } = {
      'Direct': '#3B82F6',
      'Organic Search': '#10B981',
      'Social Media': '#8B5CF6',
      'Referral': '#F59E0B',
      'Email': '#EF4444',
      'Paid Search': '#06B6D4'
    };
    return colors[source] || '#6B7280';
  }
}
