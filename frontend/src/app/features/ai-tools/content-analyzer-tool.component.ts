import { Component, inject, signal, computed, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AIContentService } from '../../core/services/ai-content.service';
import { ToastService } from '../../shared/components/toast/toast.service';

interface ContentAnalysisForm {
  content: string;
  title: string;
  contentType: string;
  targetAudience: string;
}

interface ContentAnalysisResult {
  seoScore: number;
  readabilityScore: number;
  keywordDensity: Array<{
    keyword: string;
    density: number;
    count: number;
  }>;
  suggestions: string[];
  contentStructure: string;
  toneAnalysis: string;
  engagementScore: number;
  wordCount: number;
  readingTime: number;
  complexityLevel: string;
}

@Component({
  selector: 'app-content-analyzer-tool',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
      <div class="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-yellow-500 to-orange-500 p-6 text-white">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
              </div>
              <div>
                <h2 class="text-2xl font-bold">Content Analyzer</h2>
                <p class="text-yellow-100">Analyze and improve your content performance</p>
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
                  [(ngModel)]="analysisForm().title"
                  placeholder="Enter your content title..."
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-yellow-500 dark:focus:ring-yellow-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Content *</label>
                <textarea 
                  [(ngModel)]="analysisForm().content"
                  rows="10"
                  placeholder="Paste your content here for analysis..."
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-yellow-500 dark:focus:ring-yellow-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200 resize-none"
                ></textarea>
              </div>
            </div>

            <!-- Right Column - Settings -->
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Content Type</label>
                <select 
                  [(ngModel)]="analysisForm().contentType"
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-yellow-500 dark:focus:ring-yellow-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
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
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Audience</label>
                <select 
                  [(ngModel)]="analysisForm().targetAudience"
                  class="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-yellow-500 dark:focus:ring-yellow-400 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all duration-200"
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
                  (click)="analyzeContent()"
                  [disabled]="!isFormValid() || isAnalyzing()"
                  class="w-full py-4 px-6 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold rounded-xl hover:from-yellow-600 hover:to-orange-600 transition-all duration-200 transform hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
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
                    Analyze Content
                  }
                </button>
              </div>
            </div>
          </div>

          <!-- Content Analysis Results -->
          @if (contentAnalysis()) {
            <div class="border-t border-gray-200 dark:border-gray-700 pt-6">
              <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                <svg class="w-5 h-5 mr-2 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                Content Analysis Results
              </h3>
              
              <!-- Score Overview -->
              <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <!-- SEO Score -->
                <div class="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
                  <div class="text-center">
                    <div class="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                      {{ contentAnalysis()?.seoScore }}/100
                    </div>
                    <div class="text-sm text-green-700 dark:text-green-300">SEO Score</div>
                  </div>
                </div>

                <!-- Readability Score -->
                <div class="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                  <div class="text-center">
                    <div class="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                      {{ contentAnalysis()?.readabilityScore }}/100
                    </div>
                    <div class="text-sm text-blue-700 dark:text-blue-300">Readability</div>
                  </div>
                </div>

                <!-- Engagement Score -->
                <div class="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-200 dark:border-purple-800">
                  <div class="text-center">
                    <div class="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                      {{ contentAnalysis()?.engagementScore }}/100
                    </div>
                    <div class="text-sm text-purple-700 dark:text-purple-300">Engagement</div>
                  </div>
                </div>

                <!-- Word Count -->
                <div class="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl p-4 border border-orange-200 dark:border-orange-800">
                  <div class="text-center">
                    <div class="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1">
                      {{ contentAnalysis()?.wordCount }}
                    </div>
                    <div class="text-sm text-orange-700 dark:text-orange-300">Words</div>
                  </div>
                </div>
              </div>

              <!-- Detailed Analysis -->
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Content Metrics -->
                <div class="space-y-4">
                  <h4 class="text-lg font-bold text-gray-900 dark:text-white">Content Metrics</h4>
                  
                  <!-- Reading Time -->
                  <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Reading Time</h5>
                    <p class="text-gray-900 dark:text-white text-lg font-semibold">{{ contentAnalysis()?.readingTime }} minutes</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400">Estimated time to read</p>
                  </div>

                  <!-- Complexity Level -->
                  <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Complexity Level</h5>
                    <p class="text-gray-900 dark:text-white text-lg font-semibold">{{ contentAnalysis()?.complexityLevel }}</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400">Content difficulty</p>
                  </div>

                  <!-- Content Structure -->
                  @if (contentAnalysis()?.contentStructure) {
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Content Structure</h5>
                      <p class="text-gray-900 dark:text-white text-sm">{{ contentAnalysis()?.contentStructure }}</p>
                    </div>
                  }

                  <!-- Tone Analysis -->
                  @if (contentAnalysis()?.toneAnalysis) {
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Tone Analysis</h5>
                      <p class="text-gray-900 dark:text-white text-sm">{{ contentAnalysis()?.toneAnalysis }}</p>
                    </div>
                  }
                </div>

                <!-- Analysis Results -->
                <div class="space-y-4">
                  <h4 class="text-lg font-bold text-gray-900 dark:text-white">Analysis & Suggestions</h4>
                  
                  <!-- Keyword Density -->
                  @if (contentAnalysis()?.keywordDensity && contentAnalysis()?.keywordDensity!.length > 0) {
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Keyword Density</h5>
                      <div class="space-y-2">
                        @for (item of contentAnalysis()?.keywordDensity!; track item.keyword) {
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

                  <!-- Improvement Suggestions -->
                  @if (contentAnalysis()?.suggestions && contentAnalysis()?.suggestions!.length > 0) {
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                      <h5 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Improvement Suggestions</h5>
                      <ul class="space-y-2">
                        @for (suggestion of contentAnalysis()?.suggestions!; track suggestion) {
                          <li class="text-sm text-gray-700 dark:text-gray-300 flex items-start">
                            <svg class="w-4 h-4 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            {{ suggestion }}
                          </li>
                        }
                      </ul>
                    </div>
                  }
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="flex flex-wrap gap-3 pt-6">
                <button 
                  (click)="copyAnalysis()"
                  class="px-6 py-3 bg-yellow-600 text-white rounded-xl hover:bg-yellow-700 transition-colors duration-200 flex items-center"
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
                  (click)="getImprovements()"
                  class="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200 flex items-center"
                >
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                  Get Improvements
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
export class ContentAnalyzerToolComponent {
  @Output() closeModal = new EventEmitter<void>();
  
  private aiContentService = inject(AIContentService);
  private toastService = inject(ToastService);

  analysisForm = signal<ContentAnalysisForm>({
    content: '',
    title: '',
    contentType: '',
    targetAudience: ''
  });

  isAnalyzing = signal(false);
  contentAnalysis = signal<ContentAnalysisResult | null>(null);

  isFormValid = computed(() => {
    const form = this.analysisForm();
    return !!(form.content && form.title);
  });

  analyzeContent(): void {
    if (!this.isFormValid()) return;

    this.isAnalyzing.set(true);
    this.contentAnalysis.set(null);

    this.aiContentService.analyzeContent(
      this.analysisForm().content,
      this.analysisForm().title
    ).subscribe({
      next: (response) => {
        this.isAnalyzing.set(false);
        
        // Transform the API response to match our interface
        const analysis: ContentAnalysisResult = {
          seoScore: response.analysis.seoScore || 0,
          readabilityScore: response.analysis.readabilityScore || 0,
          keywordDensity: response.analysis.keywordDensity || [],
          suggestions: response.analysis.seoRecommendations || [],
          contentStructure: response.analysis.structure || 'Not analyzed',
          toneAnalysis: 'Professional', // Mock data - can be enhanced
          engagementScore: Math.round((response.analysis.seoScore + response.analysis.readabilityScore) / 2),
          wordCount: this.analysisForm().content.split(/\s+/).length,
          readingTime: Math.ceil(this.analysisForm().content.split(/\s+/).length / 200),
          complexityLevel: this.getComplexityLevel(response.analysis.readabilityScore)
        };
        
        this.contentAnalysis.set(analysis);
        this.toastService.showSuccess('Content analysis completed successfully!');
      },
      error: (error) => {
        this.isAnalyzing.set(false);
        console.error('Content analysis error:', error);
        this.toastService.showError('Failed to analyze content. Please try again.');
      }
    });
  }

  getComplexityLevel(readabilityScore: number): string {
    if (readabilityScore >= 80) return 'Easy';
    if (readabilityScore >= 60) return 'Moderate';
    if (readabilityScore >= 40) return 'Challenging';
    return 'Complex';
  }

  copyAnalysis(): void {
    if (!this.contentAnalysis()) return;

    const analysis = this.contentAnalysis()!;
    const report = `
Content Analysis Report

SEO Score: ${analysis.seoScore}/100
Readability Score: ${analysis.readabilityScore}/100
Engagement Score: ${analysis.engagementScore}/100

Word Count: ${analysis.wordCount}
Reading Time: ${analysis.readingTime} minutes
Complexity Level: ${analysis.complexityLevel}

Content Structure: ${analysis.contentStructure}
Tone Analysis: ${analysis.toneAnalysis}

Improvement Suggestions:
${analysis.suggestions.map(sug => `• ${sug}`).join('\n')}
    `;

    navigator.clipboard.writeText(report).then(() => {
      this.toastService.showSuccess('Analysis report copied to clipboard!');
    }).catch(() => {
      this.toastService.showError('Failed to copy report');
    });
  }

  downloadReport(): void {
    if (!this.contentAnalysis()) return;

    const analysis = this.contentAnalysis()!;
    const report = `
Content Analysis Report
Generated on: ${new Date().toLocaleDateString()}

Content Title: ${this.analysisForm().title}
Content Type: ${this.analysisForm().contentType || 'Not specified'}
Target Audience: ${this.analysisForm().targetAudience || 'Not specified'}

SEO Score: ${analysis.seoScore}/100
Readability Score: ${analysis.readabilityScore}/100
Engagement Score: ${analysis.engagementScore}/100

Word Count: ${analysis.wordCount}
Reading Time: ${analysis.readingTime} minutes
Complexity Level: ${analysis.complexityLevel}

Content Structure: ${analysis.contentStructure}
Tone Analysis: ${analysis.toneAnalysis}

Improvement Suggestions:
${analysis.suggestions.map(sug => `• ${sug}`).join('\n')}

Keyword Density Analysis:
${analysis.keywordDensity.map(item => `• ${item.keyword}: ${item.count} times (${item.density}%)`).join('\n')}
    `;

    const blob = new Blob([report], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `content-analysis-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
    this.toastService.showSuccess('Analysis report downloaded successfully!');
  }

  getImprovements(): void {
    // TODO: Implement get improvements functionality
    this.toastService.showInfo('Get improvements functionality coming soon!');
  }

  close(): void {
    this.closeModal.emit();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.close();
  }
}
