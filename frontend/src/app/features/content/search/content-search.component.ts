import { Component, inject, signal, type OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

interface SearchResult {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  category: string;
  tags: string[];
  publishedAt: Date;
  updatedAt: Date;
  views: number;
  likes: number;
  featuredImage?: string;
  relevanceScore: number;
  readingTime: number;
}

@Component({
  selector: 'app-content-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="p-6 bg-gray-50 min-h-screen">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Content Search</h1>
        <p class="text-gray-600">Find exactly what you're looking for with advanced search and AI-powered recommendations</p>
      </div>

      <!-- Search Form -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <form [formGroup]="searchForm" (ngSubmit)="performSearch()" class="space-y-6">
          <!-- Main Search Input -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Search Content</label>
            <div class="relative">
              <input
                type="text"
                formControlName="query"
                class="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl text-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                placeholder="Enter keywords, topics, or questions..."
              />
              <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg class="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
            </div>
          </div>

          <!-- Advanced Filters -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                formControlName="category"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Categories</option>
                <option value="technology">Technology</option>
                <option value="marketing">Marketing</option>
                <option value="business">Business</option>
                <option value="design">Design</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
              <select
                formControlName="contentType"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Types</option>
                <option value="blog-post">Blog Post</option>
                <option value="article">Article</option>
                <option value="tutorial">Tutorial</option>
                <option value="guide">Guide</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <select
                formControlName="dateRange"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Any Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                formControlName="sortBy"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="relevance">Relevance</option>
                <option value="date">Date</option>
                <option value="views">Views</option>
                <option value="likes">Likes</option>
              </select>
            </div>
          </div>

          <!-- Search Button -->
          <div class="flex items-center justify-between">
            <button
              type="submit"
              [disabled]="!searchForm.get('query')?.value"
              class="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              Search Content
            </button>
            
            <button
              type="button"
              (click)="clearFilters()"
              class="px-4 py-3 text-gray-600 hover:text-gray-900 transition-colors duration-200"
            >
              Clear Filters
            </button>
          </div>
        </form>
      </div>

      <!-- Search Results -->
      @if (searchResults().length > 0) {
        <div class="mb-6">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-gray-900">
              {{ searchResults().length }} results found
            </h2>
            <p class="text-sm text-gray-600">
              Search completed in {{ searchTime() }}ms
            </p>
          </div>
        </div>

        <div class="space-y-6">
          @for (result of searchResults(); track result.id) {
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200">
              <div class="p-6">
                <div class="flex items-start space-x-4">
                  @if (result.featuredImage) {
                    <div class="flex-shrink-0">
                      <img [src]="result.featuredImage" [alt]="result.title" class="w-24 h-24 object-cover rounded-lg">
                    </div>
                  }
                  
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between mb-2">
                      <div class="flex items-center space-x-3">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {{ result.category }}
                        </span>
                        <span class="text-sm text-gray-500">
                          {{ result.readingTime }} min read
                        </span>
                      </div>
                      <div class="flex items-center space-x-4 text-sm text-gray-500">
                        <span class="flex items-center">
                          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                          </svg>
                          {{ result.views }}
                        </span>
                        <span class="flex items-center">
                          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                          </svg>
                          {{ result.likes }}
                        </span>
                      </div>
                    </div>

                    <h3 class="text-lg font-semibold text-gray-900 mb-2">
                      <a [routerLink]="['/content/view', result.id]" class="hover:text-blue-600 transition-colors duration-200">
                        {{ result.title }}
                      </a>
                    </h3>
                    
                    <p class="text-gray-600 text-sm mb-3 line-clamp-2">
                      {{ result.excerpt }}
                    </p>

                    <!-- Tags -->
                    <div class="flex flex-wrap gap-2 mb-3">
                      @for (tag of result.tags.slice(0, 5); track tag) {
                        <span class="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700">
                          {{ tag }}
                        </span>
                      }
                    </div>

                    <!-- Meta Info -->
                    <div class="flex items-center justify-between text-sm text-gray-500">
                      <span>By {{ result.author }} • {{ result.publishedAt | date:'MMM d, yyyy' }}</span>
                      <span class="text-blue-600 font-medium">
                        {{ result.relevanceScore }}% relevant
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      } @else if (hasSearched()) {
        <div class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
          <h3 class="text-lg font-medium text-gray-900 mb-2">No results found</h3>
          <p class="text-gray-600">Try adjusting your search terms or filters to find what you're looking for.</p>
        </div>
      }

      <!-- AI Search Suggestions -->
      @if (searchResults().length > 0) {
        <div class="mt-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <h3 class="text-lg font-semibold mb-4">AI Search Insights</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 class="font-medium mb-2">Popular Related Searches</h4>
              <div class="space-y-2">
                <button class="block text-left text-sm hover:text-blue-200 transition-colors duration-200">
                  • AI content optimization techniques
                </button>
                <button class="block text-left text-sm hover:text-blue-200 transition-colors duration-200">
                  • Content marketing strategies 2024
                </button>
                <button class="block text-left text-sm hover:text-blue-200 transition-colors duration-200">
                  • SEO best practices for blogs
                </button>
              </div>
            </div>
            <div>
              <h4 class="font-medium mb-2">Content Recommendations</h4>
              <p class="text-sm text-blue-100">
                Based on your search, you might also be interested in content about content automation, 
                audience engagement, and performance analytics.
              </p>
            </div>
          </div>
        </div>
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
export class ContentSearchComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  searchForm: FormGroup;
  searchResults = signal<SearchResult[]>([]);
  hasSearched = signal(false);
  searchTime = signal(0);

  constructor() {
    this.searchForm = this.fb.group({
      query: [''],
      category: [''],
      contentType: [''],
      dateRange: [''],
      sortBy: ['relevance']
    });
  }

  ngOnInit(): void {
    // Check for query parameters from route
    const query = this.route.snapshot.queryParamMap.get('q');
    if (query) {
      this.searchForm.patchValue({ query });
      this.performSearch();
    }
  }

  performSearch(): void {
    const query = this.searchForm.get('query')?.value;
    if (!query) return;

    this.hasSearched.set(true);
    const startTime = performance.now();

    // Simulate search delay
    setTimeout(() => {
      // Mock search results - replace with actual API call
      const mockResults: SearchResult[] = [
        {
          id: '1',
          title: 'Getting Started with AI-Powered Content Management: A Comprehensive Guide',
          excerpt: 'Learn how to leverage artificial intelligence to streamline your content creation workflow and improve engagement rates.',
          content: 'This is the content...',
          author: 'John Doe',
          category: 'Technology',
          tags: ['AI', 'Content Management', 'Productivity', 'Technology'],
          publishedAt: new Date('2024-01-15'),
          updatedAt: new Date('2024-01-15'),
          views: 2400,
          likes: 156,
          featuredImage: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=400&h=300&fit=crop',
          relevanceScore: 95,
          readingTime: 8
        },
        {
          id: '2',
          title: 'The Future of Content Marketing: AI-Driven Strategies',
          excerpt: 'Discover how AI is revolutionizing content marketing and what strategies you need to implement to stay ahead of the curve.',
          content: 'This is the content...',
          author: 'Jane Smith',
          category: 'Marketing',
          tags: ['Marketing', 'AI', 'Strategy', 'Future'],
          publishedAt: new Date('2024-01-14'),
          updatedAt: new Date('2024-01-14'),
          views: 1800,
          likes: 89,
          featuredImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
          relevanceScore: 87,
          readingTime: 6
        }
      ];

      this.searchResults.set(mockResults);
      this.searchTime.set(Math.round(performance.now() - startTime));
    }, 500);
  }

  clearFilters(): void {
    this.searchForm.reset({
      query: '',
      category: '',
      contentType: '',
      dateRange: '',
      sortBy: 'relevance'
    });
    this.searchResults.set([]);
    this.hasSearched.set(false);
  }
}
