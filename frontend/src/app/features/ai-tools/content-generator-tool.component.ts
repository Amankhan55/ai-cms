import { Component, inject, signal, computed, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AIContentService, type ContentGenerationRequest, type GeneratedContent } from '../../core/services/ai-content.service';
import { ToastService } from '../../shared/components/toast/toast.service';

interface ContentForm {
  topic: string;
  contentType: string;
  tone: string;
  length: string;
  keywords: string;
  targetAudience: string;
  industry: string;
}

@Component({
  selector: 'app-content-generator-tool',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
      <div class="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                </svg>
              </div>
              <div>
                <h2 class="text-2xl font-bold">AI Content Generator</h2>
                <p class="text-blue-100">Create engaging content in seconds</p>
              </div>
            </div>
            <button 
              (click)="close()"
              class="p-2 hover:bg-white/20 rounded-xl transition-colors duration-200"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </div>

        <!-- Content -->
        <div class="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <!-- Form Section -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <!-- Left Column -->
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Topic *</label>
                <input 
                  type="text" 
                  [value]="contentForm().topic"
                  (input)="updateForm('topic', ($any($event.target).value))"
                  placeholder="Enter your topic or subject..."
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Content Type *</label>
                <select 
                  [value]="contentForm().contentType"
                  (change)="updateForm('contentType', ($any($event.target).value))"
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                >
                  <option value="">Select content type...</option>
                  <option value="blog">Blog Post</option>
                  <option value="article">Article</option>
                  <option value="social">Social Media Post</option>
                  <option value="email">Email Newsletter</option>
                  <option value="landing">Landing Page</option>
                  <option value="product">Product Description</option>
                  <option value="press">Press Release</option>
                  <option value="case-study">Case Study</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tone *</label>
                <select 
                  [value]="contentForm().tone"
                  (change)="updateForm('tone', ($any($event.target).value))"
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                >
                  <option value="">Select tone...</option>
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="friendly">Friendly</option>
                  <option value="authoritative">Authoritative</option>
                  <option value="conversational">Conversational</option>
                  <option value="technical">Technical</option>
                  <option value="creative">Creative</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Length *</label>
                <select 
                  [value]="contentForm().length"
                  (change)="updateForm('length', ($any($event.target).value))"
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                >
                  <option value="">Select length...</option>
                  <option value="short">Short (300-500 words)</option>
                  <option value="medium">Medium (800-1200 words)</option>
                  <option value="long">Long (1500-2000 words)</option>
                  <option value="detailed">Detailed (2000+ words)</option>
                </select>
              </div>
            </div>

            <!-- Right Column -->
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Keywords</label>
                <input 
                  type="text" 
                  [value]="contentForm().keywords"
                  (input)="updateForm('keywords', ($any($event.target).value))"
                  placeholder="Enter keywords separated by commas..."
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Audience</label>
                <select 
                  [value]="contentForm().targetAudience"
                  (change)="updateForm('targetAudience', ($any($event.target).value))"
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                >
                  <option value="">Select target audience...</option>
                  <option value="general">General Public</option>
                  <option value="professionals">Professionals</option>
                  <option value="experts">Industry Experts</option>
                  <option value="beginners">Beginners</option>
                  <option value="students">Students</option>
                  <option value="business">Business Owners</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Industry</label>
                <select 
                  [value]="contentForm().industry"
                  (change)="updateForm('industry', ($any($event.target).value))"
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                >
                  <option value="">Select industry...</option>
                  <option value="technology">Technology</option>
                  <option value="healthcare">Healthcare</option>
                  <option value="finance">Finance</option>
                  <option value="education">Education</option>
                  <option value="marketing">Marketing</option>
                  <option value="ecommerce">E-commerce</option>
                  <option value="real-estate">Real Estate</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div class="pt-6">
                <button 
                  (click)="generateContent()"
                  [disabled]="!isFormValid() || isGenerating()"
                  class="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  @if (isGenerating()) {
                    <svg class="animate-spin w-6 h-6 inline mr-2" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating Content...
                  } @else {
                    <svg class="w-6 h-6 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                    </svg>
                    Generate Content with AI
                  }
                </button>
              </div>
            </div>
          </div>

          <!-- Generated Content Display -->
          @if (generatedContent()) {
            <div class="border-t border-gray-200 dark:border-gray-700 pt-6">
              <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                <svg class="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                Generated Content
              </h3>
              
              @if (generatedContentData()) {
                <div class="space-y-6">
                  <!-- Title -->
                  <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h4 class="text-lg font-bold text-gray-900 dark:text-white mb-2">Title</h4>
                    <p class="text-gray-700 dark:text-gray-300">{{ generatedContentData()?.title }}</p>
                  </div>
                  
                  <!-- Content -->
                  <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h4 class="text-lg font-bold text-gray-900 dark:text-white mb-2">Content</h4>
                    <div class="prose prose-sm max-w-none text-gray-700 dark:text-gray-300">
                      <p class="whitespace-pre-wrap">{{ generatedContentData()?.content }}</p>
                    </div>
                  </div>
                  
                  <!-- Excerpt -->
                  @if (generatedContentData()?.excerpt) {
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <h4 class="text-lg font-bold text-gray-900 dark:text-white mb-2">Excerpt</h4>
                      <p class="text-gray-700 dark:text-gray-300">{{ generatedContentData()?.excerpt }}</p>
                    </div>
                  }
                  
                  <!-- Tags and Categories -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    @if (generatedContentData()?.suggestedTags && generatedContentData()?.suggestedTags!.length > 0) {
                      <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                        <h4 class="text-lg font-bold text-gray-900 dark:text-white mb-2">Suggested Tags</h4>
                        <div class="flex flex-wrap gap-2">
                          @for (tag of generatedContentData()?.suggestedTags!; track tag) {
                            <span class="px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 text-sm rounded-full">{{ tag }}</span>
                          }
                        </div>
                      </div>
                    }
                    
                    @if (generatedContentData()?.suggestedCategories && generatedContentData()?.suggestedCategories!.length > 0) {
                      <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                        <h4 class="text-lg font-bold text-gray-900 dark:text-white mb-2">Suggested Categories</h4>
                        <div class="flex flex-wrap gap-2">
                          @for (category of generatedContentData()?.suggestedCategories!; track category) {
                            <span class="px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 text-sm rounded-full">{{ category }}</span>
                          }
                        </div>
                      </div>
                    }
                  </div>
                  
                  <!-- Action Buttons -->
                  <div class="flex flex-wrap gap-3 pt-4">
                    <button 
                      (click)="copyToClipboard()"
                      class="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 flex items-center"
                    >
                      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                      </svg>
                      Copy to Clipboard
                    </button>
                    <button 
                      (click)="downloadContent()"
                      class="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200 flex items-center"
                    >
                      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                      </svg>
                      Download
                    </button>
                    <button 
                      (click)="saveToDraft()"
                      class="px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors duration-200 flex items-center"
                    >
                      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path>
                      </svg>
                      Save to Draft
                    </button>
                  </div>
                </div>
              } @else {
                <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                  <p class="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{{ generatedContent() }}</p>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    .prose {
      line-height: 1.6;
    }
    
    .prose p {
      margin-bottom: 1rem;
    }
  `]
})
export class ContentGeneratorToolComponent {
  @Output() closeModal = new EventEmitter<void>();
  
  private aiContentService = inject(AIContentService);
  private toastService = inject(ToastService);

  contentForm = signal<ContentForm>({
    topic: '',
    contentType: '',
    tone: '',
    length: '',
    keywords: '',
    targetAudience: '',
    industry: ''
  });

  // Helper methods to update form values
  updateForm(field: keyof ContentForm, value: string): void {
    this.contentForm.update(form => ({ ...form, [field]: value }));
  }

  isGenerating = signal(false);
  generatedContent = signal<string>('');
  generatedContentData = signal<GeneratedContent | null>(null);

  isFormValid = computed(() => {
    const form = this.contentForm();
    const isValid = !!(form.topic && form.contentType && form.tone && form.length);
    return isValid;
  });

  generateContent(): void {
    if (!this.isFormValid()) {
      this.toastService.showError('Please fill in all required fields');
      return;
    }

    this.isGenerating.set(true);
    this.generatedContent.set('');
    this.generatedContentData.set(null);

    const request: ContentGenerationRequest = {
      topic: this.contentForm().topic,
      contentType: this.contentForm().contentType,
      tone: this.contentForm().tone,
      length: this.contentForm().length,
      ...(this.contentForm().keywords && { keywords: this.contentForm().keywords.split(',').map(k => k.trim()) })
    };

    this.aiContentService.generateContent(request).subscribe({
      next: (response) => {
        this.isGenerating.set(false);
        this.generatedContentData.set(response.content);
        this.generatedContent.set(response.content.content);
        this.toastService.showSuccess('Content generated successfully!');
      },
      error: (error) => {
        console.error('AI content generation error:', error);
        this.isGenerating.set(false);
        this.toastService.showError('Failed to generate content. Please try again.');
      }
    });
  }

  copyToClipboard(): void {
    const contentToCopy = this.generatedContentData()?.content || this.generatedContent();
    if (contentToCopy) {
      navigator.clipboard.writeText(contentToCopy).then(() => {
        this.toastService.showSuccess('Content copied to clipboard!');
      }).catch(() => {
        this.toastService.showError('Failed to copy to clipboard');
      });
    }
  }

  downloadContent(): void {
    const contentToDownload = this.generatedContentData()?.content || this.generatedContent();
    if (contentToDownload) {
      const blob = new Blob([contentToDownload], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-generated-content-${new Date().toISOString().split('T')[0]}.txt`;
      a.click();
      window.URL.revokeObjectURL(url);
      this.toastService.showSuccess('Content downloaded successfully!');
    }
  }

  saveToDraft(): void {
    // TODO: Implement save to draft functionality
    this.toastService.showInfo('Save to draft functionality coming soon!');
  }

  close(): void {
    this.closeModal.emit();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.close();
  }
}
