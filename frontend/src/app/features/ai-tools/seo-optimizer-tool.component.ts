import { Component, inject, signal, computed, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AIContentService } from '../../core/services/ai-content.service';
import { ToastService } from '../../shared/components/toast/toast.service';

interface SEOForm {
  content: string;
  title: string;
  targetKeywords: string;
  industry: string;
  targetAudience: string;
}

interface SEOAnalysis {
  seoScore: number;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  keywordDensity: Array<{
    keyword: string;
    count: number;
    density: number;
  }>;
  seoRecommendations: string[];
  readabilityScore: number;
  readingLevel: string;
  structure: string;
  readabilitySuggestions: string[];
}

@Component({
  selector: 'app-seo-optimizer-tool',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
      <div class="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-green-600 to-emerald-600 p-6 text-white">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
              <div>
                <h2 class="text-2xl font-bold">SEO Optimizer</h2>
                <p class="text-green-100">Optimize your content for search engines</p>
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
            <!-- Left Column - Content Input -->
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Content Title *</label>
                <input 
                  type="text" 
                  [(ngModel)]="seoForm().title"
                  placeholder="Enter your content title..."
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Content *</label>
                <textarea 
                  [(ngModel)]="seoForm().content"
                  rows="8"
                  placeholder="Paste your content here for SEO analysis..."
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200 resize-none"
                ></textarea>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Keywords</label>
                <input 
                  type="text" 
                  [(ngModel)]="seoForm().targetKeywords"
                  placeholder="Enter target keywords separated by commas..."
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                />
              </div>
            </div>

            <!-- Right Column - Settings -->
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Industry</label>
                <select 
                  [(ngModel)]="seoForm().industry"
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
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

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Audience</label>
                <select 
                  [(ngModel)]="seoForm().targetAudience"
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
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

              <div class="pt-6">
                <button 
                  (click)="analyzeSEO()"
                  [disabled]="!isFormValid() || isAnalyzing()"
                  class="w-full py-4 px-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 transform hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  @if (isAnalyzing()) {
                    <svg class="animate-spin w-6 h-6 inline mr-2" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing Content...
                  } @else {
                    <svg class="w-6 h-6 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    Analyze SEO & Readability
                  }
                </button>
              </div>
            </div>
          </div>

          <!-- SEO Analysis Results -->
          @if (seoAnalysis()) {
            <div class="border-t border-gray-200 dark:border-gray-700 pt-6">
              <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                <svg class="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                SEO Analysis Results
              </h3>
              
              <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <!-- SEO Score -->
                <div class="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border border-green-200 dark:border-green-800">
                  <div class="text-center">
                    <div class="text-4xl font-bold text-green-600 dark:text-green-400 mb-2">
                      {{ seoAnalysis()?.seoScore }}/100
                    </div>
                    <div class="text-sm text-green-700 dark:text-green-300">SEO Score</div>
                    <div class="w-full bg-green-200 dark:bg-green-800 rounded-full h-2 mt-3">
                      <div 
                        class="bg-green-600 h-2 rounded-full transition-all duration-1000"
                        [style.width.%]="seoAnalysis()?.seoScore || 0"
                      ></div>
                    </div>
                  </div>
                </div>

                <!-- Readability Score -->
                <div class="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                  <div class="text-center">
                    <div class="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                      {{ seoAnalysis()?.readabilityScore }}/100
                    </div>
                    <div class="text-sm text-blue-700 dark:text-blue-300">Readability Score</div>
                    <div class="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2 mt-3">
                      <div 
                        class="bg-blue-600 h-2 rounded-full transition-all duration-1000"
                        [style.width.%]="seoAnalysis()?.readabilityScore || 0"
                      ></div>
                    </div>
                  </div>
                </div>

                <!-- Reading Level -->
                <div class="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
                  <div class="text-center">
                    <div class="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                      {{ seoAnalysis()?.readingLevel }}
                    </div>
                    <div class="text-sm text-purple-700 dark:text-purple-300">Reading Level</div>
                  </div>
                </div>
              </div>

              <!-- Detailed Analysis -->
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- SEO Section -->
                <div class="space-y-4">
                  <h4 class="text-lg font-bold text-gray-900 dark:text-white">SEO Optimization</h4>
                  
                  <!-- Meta Title -->
                  <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Suggested Meta Title</h5>
                    <p class="text-gray-900 dark:text-white text-sm">{{ seoAnalysis()?.metaTitle }}</p>
                    <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Length: {{ seoAnalysis()?.metaTitle?.length || 0 }}/60 characters
                    </div>
                  </div>

                  <!-- Meta Description -->
                  <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Suggested Meta Description</h5>
                    <p class="text-gray-900 dark:text-white text-sm">{{ seoAnalysis()?.metaDescription }}</p>
                    <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Length: {{ seoAnalysis()?.metaDescription?.length || 0 }}/160 characters
                    </div>
                  </div>

                  <!-- Keywords -->
                  @if (seoAnalysis()?.keywords && seoAnalysis()?.keywords!.length > 0) {
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Suggested Keywords</h5>
                      <div class="flex flex-wrap gap-2">
                        @for (keyword of seoAnalysis()?.keywords!; track keyword) {
                          <span class="px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 text-xs rounded-full">{{ keyword }}</span>
                        }
                      </div>
                    </div>
                  }

                  <!-- SEO Recommendations -->
                  @if (seoAnalysis()?.seoRecommendations && seoAnalysis()?.seoRecommendations!.length > 0) {
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">SEO Recommendations</h5>
                      <ul class="space-y-2">
                        @for (rec of seoAnalysis()?.seoRecommendations!; track rec) {
                          <li class="text-sm text-gray-700 dark:text-gray-300 flex items-start">
                            <svg class="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            {{ rec }}
                          </li>
                        }
                      </ul>
                    </div>
                  }
                </div>

                <!-- Readability Section -->
                <div class="space-y-4">
                  <h4 class="text-lg font-bold text-gray-900 dark:text-white">Readability Analysis</h4>
                  
                  <!-- Content Structure -->
                  @if (seoAnalysis()?.structure) {
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Content Structure</h5>
                      <p class="text-gray-900 dark:text-white text-sm">{{ seoAnalysis()?.structure }}</p>
                    </div>
                  }

                  <!-- Readability Suggestions -->
                  @if (seoAnalysis()?.readabilitySuggestions && seoAnalysis()?.readabilitySuggestions!.length > 0) {
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Readability Suggestions</h5>
                      <ul class="space-y-2">
                        @for (suggestion of seoAnalysis()?.readabilitySuggestions!; track suggestion) {
                          <li class="text-sm text-gray-700 dark:text-gray-300 flex items-start">
                            <svg class="w-4 h-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            {{ suggestion }}
                          </li>
                        }
                      </ul>
                    </div>
                  }

                  <!-- Keyword Density -->
                  @if (seoAnalysis()?.keywordDensity && seoAnalysis()?.keywordDensity!.length > 0) {
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Keyword Density Analysis</h5>
                      <div class="space-y-2">
                        @for (item of seoAnalysis()?.keywordDensity!; track item.keyword) {
                          <div class="flex justify-between items-center text-sm">
                            <span class="text-gray-700 dark:text-gray-300">{{ item.keyword }}</span>
                            <div class="flex items-center space-x-2">
                              <span class="text-gray-500 dark:text-gray-400">{{ item.count }}x</span>
                              <span class="text-gray-500 dark:text-gray-400">({{ item.density }}%)</span>
                            </div>
                          </div>
                        }
                      </div>
                    </div>
                  }
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="flex flex-wrap gap-3 pt-6">
                <button 
                  (click)="copyAnalysis()"
                  class="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200 flex items-center"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                  </svg>
                  Copy Analysis
                </button>
                <button 
                  (click)="downloadReport()"
                  class="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 flex items-center"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  Download Report
                </button>
                <button 
                  (click)="applyOptimizations()"
                  class="px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors duration-200 flex items-center"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                  Apply Optimizations
                </button>
              </div>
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
  `]
})
export class SEOOptimizerToolComponent {
  @Output() closeModal = new EventEmitter<void>();
  
  private aiContentService = inject(AIContentService);
  private toastService = inject(ToastService);

  seoForm = signal<SEOForm>({
    content: '',
    title: '',
    targetKeywords: '',
    industry: '',
    targetAudience: ''
  });

  isAnalyzing = signal(false);
  seoAnalysis = signal<SEOAnalysis | null>(null);

  isFormValid = computed(() => {
    const form = this.seoForm();
    return !!(form.content && form.title);
  });

  analyzeSEO(): void {
    if (!this.isFormValid()) return;

    this.isAnalyzing.set(true);
    this.seoAnalysis.set(null);

    this.aiContentService.analyzeContent(
      this.seoForm().content,
      this.seoForm().title
    ).subscribe({
      next: (response) => {
        this.isAnalyzing.set(false);
        this.seoAnalysis.set(response.analysis);
        this.toastService.showSuccess('SEO analysis completed successfully!');
      },
      error: (error) => {
        this.isAnalyzing.set(false);
        console.error('SEO analysis error:', error);
        this.toastService.showError('Failed to analyze content. Please try again.');
      }
    });
  }

  copyAnalysis(): void {
    if (!this.seoAnalysis()) return;

    const analysis = this.seoAnalysis()!;
    const report = `
SEO Analysis Report

SEO Score: ${analysis.seoScore}/100
Readability Score: ${analysis.readabilityScore}/100
Reading Level: ${analysis.readingLevel}

Meta Title: ${analysis.metaTitle}
Meta Description: ${analysis.metaDescription}

Keywords: ${analysis.keywords.join(', ')}

SEO Recommendations:
${analysis.seoRecommendations.map(rec => `• ${rec}`).join('\n')}

Readability Suggestions:
${analysis.readabilitySuggestions.map(sug => `• ${sug}`).join('\n')}
    `;

    navigator.clipboard.writeText(report).then(() => {
      this.toastService.showSuccess('Analysis report copied to clipboard!');
    }).catch(() => {
      this.toastService.showError('Failed to copy report');
    });
  }

  downloadReport(): void {
    if (!this.seoAnalysis()) return;

    const analysis = this.seoAnalysis()!;
    const report = `
SEO Analysis Report
Generated on: ${new Date().toLocaleDateString()}

Content Title: ${this.seoForm().title}

SEO Score: ${analysis.seoScore}/100
Readability Score: ${analysis.readabilityScore}/100
Reading Level: ${analysis.readingLevel}

Meta Title: ${analysis.metaTitle}
Meta Description: ${analysis.metaDescription}

Keywords: ${analysis.keywords.join(', ')}

SEO Recommendations:
${analysis.seoRecommendations.map(rec => `• ${rec}`).join('\n')}

Readability Suggestions:
${analysis.readabilitySuggestions.map(sug => `• ${sug}`).join('\n')}

Content Structure: ${analysis.structure}

Keyword Density Analysis:
${analysis.keywordDensity.map(item => `• ${item.keyword}: ${item.count} times (${item.density}%)`).join('\n')}
    `;

    const blob = new Blob([report], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `seo-analysis-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
    this.toastService.showSuccess('Analysis report downloaded successfully!');
  }

  applyOptimizations(): void {
    // TODO: Implement apply optimizations functionality
    this.toastService.showInfo('Apply optimizations functionality coming soon!');
  }

  close(): void {
    this.closeModal.emit();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.close();
  }
}
