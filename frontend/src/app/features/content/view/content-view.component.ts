import { Component, inject, type OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ContentService, type Content } from '../../../core/services/content.service';
import { ToastService } from '../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-content-view',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="p-8 bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-900 dark:via-gray-800/30 dark:to-gray-700/30 min-h-screen transition-colors duration-300">
      <!-- Loading State -->
      @if (isLoading()) {
        <div class="text-center py-12">
          <div class="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-white bg-indigo-500 transition ease-in-out duration-150">
            <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Loading content...
          </div>
        </div>
      } @else if (content()) {
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-3 transition-colors duration-300">
                {{ content()?.title }}
              </h1>
              <div class="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                <span class="flex items-center">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                  </svg>
                  {{ getAuthorName(content()!) }}
                </span>
                <span class="flex items-center">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                  {{ content()?.publishedAt | date:'MMM dd, yyyy' }}
                </span>
                <span class="flex items-center">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                  </svg>
                  {{ content()?.analytics?.views || 0 }} views
                </span>
              </div>
            </div>
            <div class="flex space-x-3">
              <button
                (click)="editContent()"
                class="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all duration-200"
              >
                <svg class="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                </svg>
                Edit
              </button>
              <button
                (click)="goBack()"
                class="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
              >
                <svg class="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
                </svg>
                Back
              </button>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <!-- Main Content -->
          <div class="lg:col-span-3">
            <!-- Featured Image -->
            @if (content()?.featuredImage?.url) {
              <div class="mb-8">
                <img 
                  [src]="content()?.featuredImage?.url" 
                  [alt]="content()?.featuredImage?.alt || content()?.title"
                  class="w-full h-64 md:h-80 object-cover rounded-2xl shadow-xl"
                />
                @if (content()?.featuredImage?.caption) {
                  <p class="text-sm text-gray-500 dark:text-gray-400 text-center mt-2 italic">
                    {{ content()?.featuredImage?.caption }}
                  </p>
                }
              </div>
            }

            <!-- Content -->
            <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-8 transition-colors duration-300">
              @if (content()?.excerpt) {
                <div class="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border-l-4 border-blue-500">
                  <p class="text-lg text-blue-800 dark:text-blue-200 italic">
                    {{ content()?.excerpt }}
                  </p>
                </div>
              }

              <div class="prose prose-lg dark:prose-invert max-w-none">
                <div class="whitespace-pre-wrap text-gray-900 dark:text-white leading-relaxed">
                  {{ content()?.content }}
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Status & Meta -->
            <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
              <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">Content Details</h3>
              
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Status:</span>
                  <span [class]="getStatusBadgeClass(content()!.status)">
                    {{ content()?.status | titlecase }}
                  </span>
                </div>
                
                <div class="flex items-center justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Type:</span>
                  <span class="text-gray-900 dark:text-white font-medium">{{ content()?.contentType | titlecase }}</span>
                </div>
                
                <div class="flex items-center justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Created:</span>
                  <span class="text-gray-900 dark:text-white">{{ content()?.createdAt | date:'MMM dd, yyyy' }}</span>
                </div>
                
                <div class="flex items-center justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Updated:</span>
                  <span class="text-gray-900 dark:text-white">{{ content()?.updatedAt | date:'MMM dd, yyyy' }}</span>
                </div>
              </div>
            </div>

            <!-- Categories & Tags -->
            @if (content()?.categories?.length || content()?.tags?.length) {
              <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
                @if (content()?.categories?.length) {
                  <div class="mb-4">
                    <h4 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Categories</h4>
                    <div class="flex flex-wrap gap-2">
                      @for (category of content()?.categories; track category) {
                        <span class="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 text-sm rounded-full transition-colors duration-300">
                          {{ category }}
                        </span>
                      }
                    </div>
                  </div>
                }
                
                @if (content()?.tags?.length) {
                  <div>
                    <h4 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Tags</h4>
                    <div class="flex flex-wrap gap-2">
                      @for (tag of content()?.tags; track tag) {
                        <span class="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-full transition-colors duration-300">
                          {{ tag }}
                        </span>
                      }
                    </div>
                  </div>
                }
              </div>
            }

            <!-- Analytics -->
            @if (content()?.analytics) {
              <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
                <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">Analytics</h3>
                
                <div class="space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Views:</span>
                    <span class="text-gray-900 dark:text-white font-medium">{{ content()?.analytics?.views || 0 }}</span>
                  </div>
                  
                  <div class="flex items-center justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Likes:</span>
                    <span class="text-gray-900 dark:text-white font-medium">{{ content()?.analytics?.likes || 0 }}</span>
                  </div>
                  
                  <div class="flex items-center justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Shares:</span>
                    <span class="text-gray-900 dark:text-white font-medium">{{ content()?.analytics?.shares || 0 }}</span>
                  </div>
                  
                  <div class="flex items-center justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Comments:</span>
                    <span class="text-gray-900 dark:text-white font-medium">{{ content()?.analytics?.comments || 0 }}</span>
                  </div>
                </div>
              </div>
            }

            <!-- AI Analysis -->
            @if (content()?.aiAnalysis) {
              <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
                <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">AI Analysis</h3>
                
                <div class="space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-gray-600 dark:text-gray-400">SEO Score:</span>
                    <span class="text-gray-900 dark:text-white font-medium">{{ content()?.aiAnalysis?.seoScore || 0 }}/100</span>
                  </div>
                  
                  <div class="flex items-center justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Readability:</span>
                    <span class="text-gray-900 dark:text-white font-medium">{{ content()?.aiAnalysis?.readabilityScore || 0 }}/100</span>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      } @else {
        <!-- Error State -->
        <div class="text-center py-12">
          <div class="w-24 h-24 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-12 h-12 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2 transition-colors duration-300">Content not found</h3>
          <p class="text-gray-500 dark:text-gray-400 mb-6 transition-colors duration-300">The content you're looking for doesn't exist or has been removed.</p>
          <button
            (click)="goBack()"
            class="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors duration-200"
          >
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
            </svg>
            Go Back
          </button>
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
export class ContentViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private contentService = inject(ContentService);
  private toastService = inject(ToastService);

  content = signal<Content | null>(null);
  isLoading = signal(true);

  ngOnInit(): void {
    this.loadContent();
  }

  private loadContent(): void {
    const contentId = this.route.snapshot.paramMap.get('id');
    if (!contentId) {
      this.toastService.showError('Content ID is required');
      this.router.navigate(['/content']);
      return;
    }

    this.isLoading.set(true);
    this.contentService.getContent(contentId).subscribe({
      next: (response) => {
        this.content.set(response.content);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading content:', error);
        this.toastService.showError('Failed to load content');
        this.isLoading.set(false);
      }
    });
  }

  getAuthorName(content: Content): string {
    if (typeof content.author === 'string') {
      return content.author;
    } else if (content.author && typeof content.author === 'object') {
      return content.author.fullName || `${content.author.firstName} ${content.author.lastName}`;
    }
    return 'Unknown Author';
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'published':
        return 'px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 text-sm font-medium rounded-full transition-colors duration-300';
      case 'draft':
        return 'px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 text-sm font-medium rounded-full transition-colors duration-300';
      case 'archived':
        return 'px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm font-medium rounded-full transition-colors duration-300';
      default:
        return 'px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm font-medium rounded-full transition-colors duration-300';
    }
  }

  editContent(): void {
    if (this.content()) {
      this.router.navigate(['/content/edit', this.content()!._id]);
    }
  }

  goBack(): void {
    this.router.navigate(['/content']);
  }
}
