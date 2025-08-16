import { Component, inject, type OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ContentService, type ContentCreateRequest } from '../../../core/services/content.service';
import { AIContentService } from '../../../core/services/ai-content.service';
import { ToastService } from '../../../shared/components/toast/toast.service';

interface ContentForm {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  status: 'draft' | 'published' | 'scheduled';
  featuredImage?: string;
  publishDate?: Date;
  seoTitle?: string;
  seoDescription?: string;
}

@Component({
  selector: 'app-content-create',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-8 bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-900 dark:via-gray-800/30 dark:to-gray-700/30 min-h-screen transition-colors duration-300">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-3 transition-colors duration-300">
              Create New Content
            </h1>
            <p class="text-lg text-gray-600 dark:text-gray-300 transition-colors duration-300">Craft engaging content with AI assistance</p>
          </div>
          <div class="flex items-center space-x-3">
            <button
              (click)="saveDraft()"
              [disabled]="isSaving()"
              class="px-6 py-3 bg-gray-600 dark:bg-gray-700 text-white font-semibold rounded-xl hover:bg-gray-700 dark:hover:bg-gray-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (isSaving()) {
                <svg class="animate-spin w-5 h-5 inline mr-2" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              } @else {
                Save Draft
              }
            </button>
            <button
              (click)="publishContent()"
              [disabled]="isPublishing()"
              class="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (isPublishing()) {
                <svg class="animate-spin w-5 h-5 inline mr-2" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Publishing...
              } @else {
                Publish
              }
            </button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Main Content Form -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Title Input -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
            <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 transition-colors duration-300">Content Title</label>
            <input
              type="text"
              [ngModel]="contentForm().title"
              (ngModelChange)="updateTitle($event)"
              placeholder="Enter your content title..."
              class="w-full px-4 py-3 text-2xl font-bold text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm"
            />
          </div>

          <!-- Content Editor -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
            <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 transition-colors duration-300">Content</label>
            <textarea
              [ngModel]="contentForm().content"
              (ngModelChange)="updateContent($event)"
              rows="15"
              placeholder="Write your content here... You can use markdown formatting."
              class="w-full px-4 py-3 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm resize-none"
            ></textarea>
          </div>

          <!-- Excerpt -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
            <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 transition-colors duration-300">Excerpt</label>
            <textarea
              [ngModel]="contentForm().excerpt"
              (ngModelChange)="updateExcerpt($event)"
              rows="3"
              placeholder="Brief summary of your content..."
              class="w-full px-4 py-3 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm resize-none"
            ></textarea>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Content Settings -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
            <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">Content Settings</h3>
            
            <div class="space-y-4">
              <!-- Category -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Category</label>
                <select
                  [ngModel]="contentForm().category"
                  (ngModelChange)="updateCategory($event)"
                  class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm"
                >
                  <option value="">Select Category</option>
                  <option value="technology">Technology</option>
                  <option value="marketing">Marketing</option>
                  <option value="business">Business</option>
                  <option value="design">Design</option>
                  <option value="ai">Artificial Intelligence</option>
                  <option value="content">Content Marketing</option>
                </select>
              </div>

              <!-- Status -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Status</label>
                <select
                  [ngModel]="contentForm().status"
                  (ngModelChange)="updateStatus($event)"
                  class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>

              <!-- Tags -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Tags</label>
                <input
                  type="text"
                  [(ngModel)]="tagsInput"
                  (keydown.enter)="addTag()"
                  placeholder="Type tags and press Enter..."
                  class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm"
                />
                <div class="flex flex-wrap gap-2 mt-2">
                  @for (tag of contentForm().tags; track tag) {
                    <span class="px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 text-sm rounded-full flex items-center transition-colors duration-300">
                      {{ tag }}
                      <button
                        (click)="removeTag(tag)"
                        class="ml-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
                      >
                        ×
                      </button>
                    </span>
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- AI Assistance -->
          <div class="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-2xl p-6 text-white">
            <h3 class="text-lg font-bold mb-4 flex items-center">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
              </svg>
              AI Assistance
            </h3>
            
            <div class="space-y-3">
              <button
                (click)="generateTitle()"
                [disabled]="isGeneratingTitle()"
                class="w-full p-3 bg-white/20 rounded-xl hover:bg-white/30 transition-all duration-200 text-left disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div class="font-semibold">
                  @if (isGeneratingTitle()) {
                    <svg class="animate-spin w-4 h-4 inline mr-2" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  } @else {
                    Generate Title
                  }
                </div>
                <div class="text-sm text-blue-100">AI-powered title suggestions</div>
              </button>
              
              <button
                (click)="generateExcerpt()"
                [disabled]="isGeneratingExcerpt()"
                class="w-full p-3 bg-white/20 rounded-xl hover:bg-white/30 transition-all duration-200 text-left disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div class="font-semibold">
                  @if (isGeneratingExcerpt()) {
                    <svg class="animate-spin w-4 h-4 inline mr-2" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  } @else {
                    Generate Excerpt
                  }
                </div>
                <div class="text-sm text-blue-100">Auto-summarize content</div>
              </button>
              
              <button
                (click)="suggestTags()"
                [disabled]="isGeneratingTags()"
                class="w-full p-3 bg-white/20 rounded-xl hover:bg-white/30 transition-all duration-200 text-left disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div class="font-semibold">
                  @if (isGeneratingTags()) {
                    <svg class="animate-spin w-4 h-4 inline mr-2" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  } @else {
                    Suggest Tags
                  }
                </div>
                <div class="text-sm text-blue-100">Smart tag recommendations</div>
              </button>
            </div>
          </div>

          <!-- SEO Settings -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
            <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 transition-colors duration-300">SEO Settings</h3>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">SEO Title</label>
                <input
                  type="text"
                  [ngModel]="contentForm().seoTitle"
                  (ngModelChange)="updateSeoTitle($event)"
                  placeholder="SEO optimized title..."
                  class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm"
                />
              </div>
              
              <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">SEO Description</label>
                <textarea
                  [ngModel]="contentForm().seoDescription"
                  (ngModelChange)="updateSeoDescription($event)"
                  rows="3"
                  placeholder="Meta description for search engines..."
                  class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm resize-none"
                ></textarea>
              </div>
            </div>
          </div>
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
export class ContentCreateComponent implements OnInit {
  private contentService = inject(ContentService);
  private aiContentService = inject(AIContentService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  contentForm = signal<ContentForm>({
    title: '',
    excerpt: '',
    content: '',
    category: '',
    tags: [],
    status: 'draft',
    seoTitle: '',
    seoDescription: ''
  });

  tagsInput = signal('');
  isSaving = signal(false);
  isPublishing = signal(false);
  isGeneratingTitle = signal(false);
  isGeneratingExcerpt = signal(false);
  isGeneratingTags = signal(false);

  ngOnInit(): void {
    // Initialize component
  }

  updateTitle(value: string): void {
    this.contentForm.update(form => ({ ...form, title: value }));
  }

  updateContent(value: string): void {
    this.contentForm.update(form => ({ ...form, content: value }));
  }

  updateExcerpt(value: string): void {
    this.contentForm.update(form => ({ ...form, excerpt: value }));
  }

  updateCategory(value: string): void {
    this.contentForm.update(form => ({ ...form, category: value }));
  }

  updateStatus(value: 'draft' | 'published' | 'scheduled'): void {
    this.contentForm.update(form => ({ ...form, status: value }));
  }

  updateSeoTitle(value: string): void {
    this.contentForm.update(form => ({ ...form, seoTitle: value }));
  }

  updateSeoDescription(value: string): void {
    this.contentForm.update(form => ({ ...form, seoDescription: value }));
  }

  addTag(): void {
    const tag = this.tagsInput().trim();
    if (tag && !this.contentForm().tags.includes(tag)) {
      this.contentForm.update(form => ({
        ...form,
        tags: [...form.tags, tag]
      }));
      this.tagsInput.set('');
    }
  }

  removeTag(tag: string): void {
    this.contentForm.update(form => ({
      ...form,
      tags: form.tags.filter(t => t !== tag)
    }));
  }

  generateTitle(): void {
    if (!this.contentForm().content.trim()) {
      this.toastService.showError('Please add some content before generating a title');
      return;
    }

    this.isGeneratingTitle.set(true);
    
    this.aiContentService.generateTitles(
      this.contentForm().content,
      undefined,
      'professional'
    ).subscribe({
      next: (response) => {
        this.isGeneratingTitle.set(false);
        if (response.titles && response.titles.length > 0) {
          // Use the first suggested title
          this.contentForm.update(form => ({ ...form, title: response.titles[0] || '' }));
          this.toastService.showSuccess('Title generated successfully!');
        }
      },
      error: (error) => {
        this.isGeneratingTitle.set(false);
        console.error('Title generation error:', error);
        this.toastService.showError('Failed to generate title. Please try again.');
      }
    });
  }

  generateExcerpt(): void {
    if (!this.contentForm().content.trim()) {
      this.toastService.showError('Please add some content before generating an excerpt');
      return;
    }

    this.isGeneratingExcerpt.set(true);
    
    this.aiContentService.generateExcerpt(
      this.contentForm().content,
      this.contentForm().title || 'Untitled',
      'professional',
      'medium'
    ).subscribe({
      next: (response) => {
        this.isGeneratingExcerpt.set(false);
        this.contentForm.update(form => ({ ...form, excerpt: response.excerpt }));
        this.toastService.showSuccess('Excerpt generated successfully!');
      },
      error: (error) => {
        this.isGeneratingExcerpt.set(false);
        console.error('Excerpt generation error:', error);
        this.toastService.showError('Failed to generate excerpt. Please try again.');
      }
    });
  }

  suggestTags(): void {
    if (!this.contentForm().content.trim() && !this.contentForm().title.trim()) {
      this.toastService.showError('Please add content or title before suggesting tags');
      return;
    }

    this.isGeneratingTags.set(true);
    
    this.aiContentService.suggestTags(
      this.contentForm().content,
      this.contentForm().title
    ).subscribe({
      next: (response) => {
        this.isGeneratingTags.set(false);
        if (response.tags && response.tags.length > 0) {
          this.contentForm.update(form => ({ ...form, tags: response.tags }));
          this.toastService.showSuccess('Tags suggested successfully!');
        }
      },
      error: (error) => {
        this.isGeneratingTags.set(false);
        console.error('Tag suggestion error:', error);
        this.toastService.showError('Failed to suggest tags. Please try again.');
      }
    });
  }

  saveDraft(): void {
    if (!this.contentForm().title.trim()) {
      this.toastService.showError('Please enter a title before saving');
      return;
    }
    
    this.isSaving.set(true);
    
    const contentData: ContentCreateRequest = {
      title: this.contentForm().title,
      content: this.contentForm().content,
      excerpt: this.contentForm().excerpt,
      contentType: 'article',
      categories: this.contentForm().category ? [this.contentForm().category] : [],
      tags: this.contentForm().tags,
      status: 'draft',
      seo: {
        metaTitle: this.contentForm().seoTitle || undefined,
        metaDescription: this.contentForm().seoDescription || undefined
      }
    };

    this.contentService.createContent(contentData).subscribe({
      next: (response) => {
        this.isSaving.set(false);
        this.toastService.showSuccess('Draft saved successfully!');
        console.log('Content saved:', response);
        
        // Optionally redirect to content list or edit page
        // this.router.navigate(['/content']);
      },
      error: (error) => {
        this.isSaving.set(false);
        console.error('Save error:', error);
        
        // Show more detailed error message
        let errorMessage = 'Failed to save draft. Please try again.';
        if (error.error?.details && Array.isArray(error.error.details)) {
          errorMessage = error.error.details.join(', ');
        } else if (error.error?.error) {
          errorMessage = error.error.error;
        }
        
        this.toastService.showError(errorMessage);
      }
    });
  }

  publishContent(): void {
    if (!this.contentForm().title.trim()) {
      this.toastService.showError('Please enter a title before publishing');
      return;
    }
    
    if (!this.contentForm().content.trim()) {
      this.toastService.showError('Please enter content before publishing');
      return;
    }
    
    if (!this.contentForm().category) {
      this.toastService.showError('Please select a category before publishing');
      return;
    }
    
    this.isPublishing.set(true);
    
    const contentData: ContentCreateRequest = {
      title: this.contentForm().title,
      content: this.contentForm().content,
      excerpt: this.contentForm().excerpt,
      contentType: 'article',
      categories: [this.contentForm().category],
      tags: this.contentForm().tags,
      status: 'published',
      seo: {
        metaTitle: this.contentForm().seoTitle || undefined,
        metaDescription: this.contentForm().seoDescription || undefined
      }
    };

    this.contentService.createContent(contentData).subscribe({
      next: (response) => {
        this.isPublishing.set(false);
        this.toastService.showSuccess('Content published successfully!');
        console.log('Content published:', response);
        
        // Redirect to content list or view page
        this.router.navigate(['/content']);
      },
      error: (error) => {
        this.isPublishing.set(false);
        console.error('Publish error:', error);
        
        // Show more detailed error message
        let errorMessage = 'Failed to publish content. Please try again.';
        if (error.error?.details && Array.isArray(error.error.details)) {
          errorMessage = error.error.details.join(', ');
        } else if (error.error?.error) {
          errorMessage = error.error.error;
        }
        
        this.toastService.showError(errorMessage);
      }
    });
  }
}
