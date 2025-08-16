import { Component, inject, type OnInit, signal, type OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { ContentService, type Content, type ContentListResponse } from '../../../core/services/content.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Subject, takeUntil } from 'rxjs';

interface ContentItem {
  id: string;
  title: string;
  excerpt: string;
  status: 'published' | 'draft' | 'scheduled';
  author: string;
  category: string;
  tags: string[];
  publishedAt: Date | null;
  updatedAt: Date;
  views: number;
  likes: number;
  featuredImage?: string;
}

@Component({
  selector: 'app-content-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="p-8 bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-900 dark:via-gray-800/30 dark:to-gray-700/30 min-h-screen transition-colors duration-300">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-3 transition-colors duration-300">
              Content Management
            </h1>
            <p class="text-lg text-gray-600 dark:text-gray-300 transition-colors duration-300">Manage and organize your content effectively</p>
          </div>
          <a
            routerLink="/content/create"
            class="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-500/30 transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
          >
            <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Create New Content
          </a>
        </div>
      </div>

      <!-- Filters and Search -->
      <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-4 sm:p-6 mb-6 sm:mb-8 transition-colors duration-300">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <!-- Search -->
          <div class="sm:col-span-2">
            <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Search Content</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg class="h-5 w-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search content by title, author, or tags..."
                class="block w-full pl-12 pr-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm"
                [(ngModel)]="searchTerm"
                (input)="onSearch()"
              />
            </div>
          </div>

          <!-- Status Filter -->
          <div>
            <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Status</label>
            <select
              [(ngModel)]="statusFilter"
              (change)="onFilterChange()"
              class="block w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm"
            >
              <option value="">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <!-- Category Filter -->
          <div>
            <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Category</label>
            <select
              [(ngModel)]="categoryFilter"
              (change)="onFilterChange()"
              class="block w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm"
            >
              <option value="">All Categories</option>
              <option value="technology">Technology</option>
              <option value="marketing">Marketing</option>
              <option value="business">Business</option>
              <option value="design">Design</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Content Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-4 sm:p-6 transition-colors duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 transition-colors duration-300">Total Content</p>
              <p class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ contentStats().totalContent }}</p>
            </div>
            <div class="p-2 sm:p-3 bg-blue-100 dark:bg-blue-900/20 rounded-xl transition-colors duration-300">
              <svg class="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-4 sm:p-6 transition-colors duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 transition-colors duration-300">Published</p>
              <p class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ contentStats().publishedCount }}</p>
            </div>
            <div class="p-2 sm:p-3 bg-green-100 dark:bg-green-900/20 rounded-xl transition-colors duration-300">
              <svg class="w-5 h-5 sm:w-6 sm:h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-4 sm:p-6 transition-colors duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 transition-colors duration-300">Drafts</p>
              <p class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ contentStats().draftCount }}</p>
            </div>
            <div class="p-2 sm:p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-xl transition-colors duration-300">
              <svg class="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-4 sm:p-6 transition-colors duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 transition-colors duration-300">Total Views</p>
              <p class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ contentStats().totalViews }}</p>
            </div>
            <div class="p-2 sm:p-3 bg-purple-100 dark:bg-purple-900/20 rounded-xl transition-colors duration-300">
              <svg class="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      @if (isLoading()) {
        <div class="text-center py-12">
          <div class="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-white bg-indigo-500 hover:bg-indigo-400 transition ease-in-out duration-150 cursor-not-allowed">
            <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Loading content...
          </div>
        </div>
      } @else {
        <!-- Content Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          @for (content of contentItems(); track content._id) {
            <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 sm:hover:-translate-y-2 group">
              <!-- Featured Image -->
              @if (content.featuredImage?.url) {
                <div class="h-40 sm:h-48 bg-gradient-to-br from-gray-200 to-gray-300 relative overflow-hidden">
                  <img [src]="content.featuredImage!.url" [alt]="content.featuredImage?.alt || content.title" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                  <div class="absolute top-3 sm:top-4 right-3 sm:right-4">
                    <span [class]="getStatusBadgeClass(content.status)">
                      {{ content.status | titlecase }}
                    </span>
                  </div>
                </div>
              } @else {
                <div class="h-40 sm:h-48 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center relative">
                  <div class="text-4xl sm:text-6xl font-bold text-blue-300">{{ content.title.charAt(0) }}</div>
                  <div class="absolute top-3 sm:top-4 right-3 sm:right-4">
                    <span [class]="getStatusBadgeClass(content.status)">
                      {{ content.status | titlecase }}
                    </span>
                  </div>
                </div>
              }

              <!-- Content Info -->
              <div class="p-4 sm:p-6">
                <div class="flex items-start justify-between mb-3">
                  <h3 class="text-base sm:text-lg font-bold text-gray-900 dark:text-white line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
                    {{ content.title }}
                  </h3>
                </div>
                
                <p class="text-gray-600 dark:text-gray-300 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">{{ content.excerpt || 'No excerpt available' }}</p>
                
                <!-- Meta Information -->
                <div class="space-y-2 sm:space-y-3 mb-3 sm:mb-4">
                  <div class="flex items-center text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                    <svg class="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                    <span class="truncate">{{ getAuthorName(content) }}</span>
                  </div>
                  
                  @if (content.categories.length > 0) {
                    <div class="flex items-center text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      <svg class="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 11h.01M7 15h.01M7 19h.01M11 7h.01M11 11h.01M11 15h.01M11 19h.01M15 7h.01M15 11h.01M15 15h.01M15 19h.01M19 7h.01M19 11h.01M19 15h.01M19 19h.01"></path>
                      </svg>
                      <span class="truncate">{{ content.categories[0] }}</span>
                    </div>
                  }
                  
                  @if (content.publishedAt) {
                    <div class="flex items-center text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      <svg class="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                      </svg>
                      <span class="truncate">{{ content.publishedAt | date:'MMM dd, yyyy' }}</span>
                    </div>
                  }
                </div>

                <!-- Tags -->
                @if (content.tags.length > 0) {
                  <div class="flex flex-wrap gap-1 sm:gap-2 mb-3 sm:mb-4">
                    @for (tag of content.tags.slice(0, 3); track tag) {
                      <span class="px-2 sm:px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 text-xs font-medium rounded-full transition-colors duration-300">
                        {{ tag }}
                      </span>
                    }
                    @if (content.tags.length > 3) {
                      <span class="px-2 sm:px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-medium rounded-full transition-colors duration-300">
                        +{{ content.tags.length - 3 }}
                      </span>
                    }
                  </div>
                }

                <!-- Stats and Actions -->
                <div class="flex items-center justify-between pt-3 sm:pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div class="flex items-center space-x-3 sm:space-x-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                    <div class="flex items-center">
                      <svg class="w-3 h-3 sm:w-4 sm:h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                      </svg>
                      <span class="truncate">{{ (content.analytics?.views || 0).toLocaleString() }}</span>
                    </div>
                    <div class="flex items-center">
                      <svg class="w-3 h-3 sm:w-4 sm:h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                      </svg>
                      <span class="truncate">{{ content.analytics?.likes || 0 }}</span>
                    </div>
                  </div>
                  
                  <div class="flex items-center space-x-1 sm:space-x-2">
                    <button 
                      (click)="editContent(content._id!)"
                      class="p-1.5 sm:p-2 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                      title="Edit content"
                    >
                      <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                      </svg>
                    </button>
                    <button 
                      (click)="viewContent(content._id!)"
                      class="p-1.5 sm:p-2 text-gray-400 dark:text-gray-500 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all duration-200"
                      title="View content"
                    >
                      <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                      </svg>
                    </button>
                    <button 
                      (click)="deleteContent(content._id!)"
                      class="p-1.5 sm:p-2 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200"
                      title="Delete content"
                    >
                      <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>

        <!-- Pagination -->
        @if (pagination().totalPages > 1) {
          <div class="mt-8 flex items-center justify-center space-x-2">
            <button
              (click)="previousPage()"
              [disabled]="pagination().currentPage === 1"
              class="px-4 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              Previous
            </button>
            
            @for (page of getPageNumbers(); track page) {
              <button
                (click)="goToPage(page)"
                [class]="page === pagination().currentPage 
                  ? 'px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-blue-600 rounded-md' 
                  : 'px-4 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200'"
              >
                {{ page }}
              </button>
            }
            
            <button
              (click)="nextPage()"
              [disabled]="pagination().currentPage === pagination().totalPages"
              class="px-4 py-2 text-sm font-medium text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              Next
            </button>
          </div>
        }

        <!-- Empty State -->
        @if (contentItems().length === 0 && !isLoading()) {
          <div class="text-center py-12">
            <div class="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-300">
              <svg class="w-12 h-12 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
              </svg>
            </div>
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2 transition-colors duration-300">No content found</h3>
            <p class="text-gray-500 dark:text-gray-400 mb-6 transition-colors duration-300">Try adjusting your search or filter criteria</p>
            <a
              routerLink="/content/create"
              class="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors duration-200"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
              </svg>
              Create Your First Content
            </a>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class ContentListComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private contentService = inject(ContentService);
  private toastService = inject(ToastService);

  private destroy$ = new Subject<void>();

  searchTerm = signal('');
  statusFilter = signal('');
  categoryFilter = signal('');
  
  contentItems = signal<Content[]>([]);
  pagination = signal<ContentListResponse['pagination']>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  });
  isLoading = signal(false);

  ngOnInit(): void {
    this.loadContent();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadContent(page: number = 1, search: string = '', status: string = '', category: string = '') {
    this.isLoading.set(true);
    this.contentService.getContents(page, search, status, category)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ContentListResponse) => {
          this.contentItems.set(response.content);
          this.pagination.set(response.pagination);
        },
        error: (error: any) => {
          this.toastService.showError('Failed to fetch content', error);
        },
        complete: () => {
          this.isLoading.set(false);
        }
      });
  }

  onSearch(): void {
    this.loadContent(1, this.searchTerm(), this.statusFilter(), this.categoryFilter());
  }

  onFilterChange(): void {
    this.loadContent(1, this.searchTerm(), this.statusFilter(), this.categoryFilter());
  }

  getPageNumbers(): number[] {
    const totalPages = this.pagination().totalPages;
    const currentPage = this.pagination().currentPage;
    const pages: number[] = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, 5);
      } else if (currentPage >= totalPages - 2) {
        pages.push(totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(currentPage - 1, currentPage, currentPage + 1);
      }
    }
    return pages;
  }

  goToPage(page: number): void {
    this.loadContent(page, this.searchTerm(), this.statusFilter(), this.categoryFilter());
  }

  previousPage(): void {
    this.loadContent(this.pagination().currentPage - 1, this.searchTerm(), this.statusFilter(), this.categoryFilter());
  }

  nextPage(): void {
    this.loadContent(this.pagination().currentPage + 1, this.searchTerm(), this.statusFilter(), this.categoryFilter());
  }

  editContent(id: string): void {
    this.router.navigate(['/content/edit', id]);
  }

  viewContent(id: string): void {
    this.router.navigate(['/content/view', id]);
  }

  deleteContent(id: string): void {
    if (confirm('Are you sure you want to delete this content?')) {
      this.isLoading.set(true);
      this.contentService.deleteContent(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.toastService.showSuccess('Content deleted successfully');
            this.loadContent(this.pagination().currentPage, this.searchTerm(), this.statusFilter(), this.categoryFilter());
          },
          error: (error: any) => {
            this.toastService.showError('Failed to delete content', error);
          },
          complete: () => {
            this.isLoading.set(false);
          }
        });
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'published':
        return 'px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full';
      case 'draft':
        return 'px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full';
      case 'scheduled':
        return 'px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full';
      default:
        return 'px-3 py-1 bg-gray-100 text-gray-800 text-xs font-semibold rounded-full';
    }
  }

  getAuthorName(content: Content): string {
    if (typeof content.author === 'string') {
      return content.author;
    } else if (content.author && typeof content.author === 'object') {
      return content.author.fullName || `${content.author.firstName} ${content.author.lastName}`;
    }
    return 'Unknown Author';
  }

  contentStats(): {
    totalContent: number;
    publishedCount: number;
    draftCount: number;
    totalViews: number;
  } {
    return {
      totalContent: this.pagination().totalItems,
      publishedCount: this.contentItems().filter(item => item.status === 'published').length,
      draftCount: this.contentItems().filter(item => item.status === 'draft').length,
      totalViews: this.contentItems().reduce((total, item) => total + (item.analytics?.views || 0), 0)
    };
  }
}

