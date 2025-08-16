import { Component, inject, type OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AIContentService, type ContentGenerationRequest, type GeneratedContent } from '../../core/services/ai-content.service';
import { ToastService } from '../../shared/components/toast/toast.service';
import { ContentGeneratorToolComponent } from './content-generator-tool.component';
import { SEOOptimizerToolComponent } from './seo-optimizer-tool.component';
import { ContentAnalyzerToolComponent } from './content-analyzer-tool.component';

interface AITool {
  id: string;
  name: string;
  description: string;
  category: 'content' | 'seo' | 'analytics' | 'optimization';
  status: 'available' | 'beta' | 'coming-soon';
  usage: number;
  accuracy: number;
  icon: string;
  color: string;
}

interface ContentGenerationForm {
  contentType: string;
  topic: string;
  tone: string;
  length: string;
}

@Component({
  selector: 'app-ai-tools',
  standalone: true,
  imports: [CommonModule, FormsModule, ContentGeneratorToolComponent, SEOOptimizerToolComponent, ContentAnalyzerToolComponent],
  template: `
    <div class="p-8 bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-900 dark:via-gray-800/30 dark:to-gray-700/30 min-h-screen transition-colors duration-300">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-3 transition-colors duration-300">
              AI-Powered Tools
            </h1>
            <p class="text-lg text-gray-600 dark:text-gray-300 transition-colors duration-300">Leverage artificial intelligence to enhance your content creation and optimization</p>
          </div>
          <div class="flex items-center space-x-3">
            <div class="text-right">
              <p class="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-300">AI Status</p>
              <p class="text-sm font-medium text-green-600 dark:text-green-400 transition-colors duration-300">All Systems Active</p>
            </div>
            <div class="w-3 h-3 bg-green-400 dark:bg-green-500 rounded-full animate-pulse transition-colors duration-300"></div>
          </div>
        </div>
      </div>

      <!-- AI Stats Overview -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 transition-colors duration-300">AI Tools</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ getTotalTools() }}</p>
            </div>
            <div class="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-xl transition-colors duration-300">
              <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 transition-colors duration-300">Total Usage</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ getTotalUsage() }}</p>
            </div>
            <div class="p-3 bg-green-100 dark:bg-green-900/20 rounded-xl transition-colors duration-300">
              <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 transition-colors duration-300">Avg. Accuracy</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ getAverageAccuracy() }}%</p>
            </div>
            <div class="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-xl transition-colors duration-300">
              <svg class="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 transition-colors duration-300">Active Users</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-300">1.2K</p>
            </div>
            <div class="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-xl transition-colors duration-300">
              <svg class="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Search and Filter -->
      <div class="mb-6 flex flex-col sm:flex-row gap-4">
        <div class="flex-1">
          <input 
            type="text" 
            [(ngModel)]="searchTerm"
            placeholder="Search AI tools..."
            class="w-full p-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-200"
          />
        </div>
        <div class="sm:w-48">
          <select 
            [(ngModel)]="selectedCategory"
            class="w-full p-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-200"
          >
            <option value="all">All Categories</option>
            <option value="content">Content</option>
            <option value="seo">SEO</option>
            <option value="analytics">Analytics</option>
            <option value="optimization">Optimization</option>
          </select>
        </div>
      </div>

      <!-- AI Tools Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
        @for (tool of filteredTools(); track tool.id) {
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group">
            <!-- Tool Header -->
            <div class="p-6 border-b border-gray-100 dark:border-gray-700 transition-colors duration-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50" (click)="showToolDetails(tool)">
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center space-x-3">
                  <div class="p-3 rounded-xl" [style.background]="tool.color + '20'">
                    <svg class="w-6 h-6" [style.color]="tool.color" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="tool.icon"></path>
                    </svg>
                  </div>
                  <div>
                    <h3 class="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                      {{ tool.name }}
                    </h3>
                    <span [class]="getStatusBadgeClass(tool.status)">
                      {{ tool.status | titlecase }}
                    </span>
                  </div>
                </div>
              </div>
              
              <p class="text-gray-600 dark:text-gray-400 text-sm leading-relaxed transition-colors duration-300">{{ tool.description }}</p>
            </div>

            <!-- Tool Metrics -->
            <div class="p-6">
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div class="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl transition-colors duration-300">
                  <p class="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ tool.usage }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-300">Uses Today</p>
                </div>
                <div class="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl transition-colors duration-300">
                  <p class="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ tool.accuracy }}%</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-300">Accuracy</p>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="space-y-3">
                @if (tool.status === 'available') {
                  <button 
                    (click)="useTool(tool)"
                    [disabled]="activeTool() === tool.id"
                    [class]="activeTool() === tool.id ? 
                      'w-full py-3 px-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl transition-all duration-200 transform scale-95 shadow-lg cursor-not-allowed' :
                      'w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl'"
                  >
                    @if (activeTool() === tool.id) {
                      <svg class="animate-spin w-5 h-5 inline mr-2" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Active...
                    } @else {
                      <svg class="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                      </svg>
                      Use Tool
                    }
                  </button>
                } @else if (tool.status === 'beta') {
                  <button 
                    (click)="useTool(tool)"
                    [disabled]="activeTool() === tool.id"
                    [class]="activeTool() === tool.id ? 
                      'w-full py-3 px-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl transition-all duration-200 transform scale-95 shadow-lg cursor-not-allowed' :
                      'w-full py-3 px-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-xl hover:from-yellow-600 hover:to-orange-600 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl'"
                  >
                    @if (activeTool() === tool.id) {
                      <svg class="animate-spin w-5 h-5 inline mr-2" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Active...
                    } @else {
                      <svg class="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      Try Beta
                    }
                  </button>
                } @else {
                  <button 
                    (click)="showComingSoon(tool)"
                    class="w-full py-3 px-4 bg-gray-400 text-white font-semibold rounded-xl cursor-not-allowed opacity-75 hover:opacity-100 transition-opacity duration-200"
                  >
                    <svg class="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    Coming Soon
                  </button>
                }
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Recent AI Activities -->
      <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center transition-colors duration-300">
          <svg class="w-6 h-6 text-green-600 dark:text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          Recent AI Activities
        </h3>
        
        <div class="space-y-4">
          <div class="flex items-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-100 dark:border-blue-800 transition-colors duration-300">
            <div class="w-10 h-10 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mr-4 transition-colors duration-300">
              <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
              </svg>
            </div>
            <div class="flex-1">
              <p class="text-sm font-semibold text-gray-900 dark:text-white transition-colors duration-300">Content generated for "AI Marketing Strategies"</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-300">2 minutes ago • 95% accuracy</p>
            </div>
            <span class="text-sm text-green-600 dark:text-green-400 font-semibold transition-colors duration-300">Success</span>
          </div>

          <div class="flex items-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-100 dark:border-green-800 transition-colors duration-300">
            <div class="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mr-4 transition-colors duration-300">
              <svg class="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
              </svg>
            </div>
            <div class="flex-1">
              <p class="text-sm font-semibold text-gray-900 dark:text-white transition-colors duration-300">SEO analysis completed for "Content Optimization"</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-300">15 minutes ago • 92% accuracy</p>
            </div>
            <span class="text-sm text-green-600 dark:text-green-400 font-semibold transition-colors duration-300">Success</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Tool Modals -->
    @if (showContentGenerator()) {
      <app-content-generator-tool (closeModal)="closeContentGenerator()"></app-content-generator-tool>
    }
    
    @if (showSEOOptimizer()) {
      <app-seo-optimizer-tool (closeModal)="closeSEOOptimizer()"></app-seo-optimizer-tool>
    }
    
    @if (showContentAnalyzer()) {
      <app-content-analyzer-tool (closeModal)="closeContentAnalyzer()"></app-content-analyzer-tool>
    }
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AIToolsComponent implements OnInit {
  private aiContentService = inject(AIContentService);
  private toastService = inject(ToastService);

  activeTool = signal<string | null>(null);
  searchTerm = signal('');
  selectedCategory = signal<string>('all');
  
  // Tool modal signals
  showContentGenerator = signal(false);
  showSEOOptimizer = signal(false);
  showContentAnalyzer = signal(false);

  filteredTools = computed(() => {
    const search = this.searchTerm().toLowerCase();
    const category = this.selectedCategory();
    
    return this.aiTools().filter(tool => {
      const matchesSearch = tool.name.toLowerCase().includes(search) || 
                           tool.description.toLowerCase().includes(search);
      const matchesCategory = category === 'all' || tool.category === category;
      
      return matchesSearch && matchesCategory;
    });
  });

  aiTools = signal<AITool[]>([
    {
      id: '1',
      name: 'Content Generator',
      description: 'Create engaging blog posts, articles, and social media content with AI assistance.',
      category: 'content',
      status: 'available',
      usage: 156,
      accuracy: 95,
      icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
      color: '#3B82F6'
    },
    {
      id: '2',
      name: 'SEO Optimizer',
      description: 'Optimize your content for search engines with AI-powered keyword analysis and suggestions.',
      category: 'seo',
      status: 'available',
      usage: 89,
      accuracy: 92,
      icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
      color: '#10B981'
    },
    {
      id: '3',
      name: 'Content Analyzer',
      description: 'Analyze content performance and get AI-powered recommendations for improvement.',
      category: 'analytics',
      status: 'beta',
      usage: 67,
      accuracy: 88,
      icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
      color: '#F59E0B'
    },
    {
      id: '4',
      name: 'Image Generator',
      description: 'Create stunning visuals and graphics for your content using AI image generation.',
      category: 'content',
      status: 'coming-soon',
      usage: 0,
      accuracy: 0,
      icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z',
      color: '#8B5CF6'
    },
    {
      id: '5',
      name: 'Performance Predictor',
      description: 'Predict content performance and engagement rates using machine learning algorithms.',
      category: 'analytics',
      status: 'beta',
      usage: 34,
      accuracy: 85,
      icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
      color: '#EF4444'
    },
    {
      id: '6',
      name: 'Content Translator',
      description: 'Translate your content into multiple languages with AI-powered accuracy.',
      category: 'optimization',
      status: 'coming-soon',
      usage: 0,
      accuracy: 0,
      icon: 'M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129',
      color: '#06B6D4'
    }
  ]);

  ngOnInit(): void {
    // Initialize component
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'available':
        return 'px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 text-xs font-semibold rounded-full transition-colors duration-300';
      case 'beta':
        return 'px-3 py-1 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 text-xs font-semibold rounded-full transition-colors duration-300';
      case 'coming-soon':
        return 'px-3 py-1 bg-gray-100 dark:bg-gray-700/50 text-gray-800 dark:text-gray-200 text-xs font-semibold rounded-full transition-colors duration-300';
      default:
        return 'px-3 py-1 bg-gray-100 dark:bg-gray-700/50 text-gray-800 dark:text-gray-200 text-xs font-semibold rounded-full transition-colors duration-300';
    }
  }

  getTotalTools(): number {
    return this.filteredTools().length;
  }

  getTotalUsage(): number {
    return this.filteredTools().reduce((total, tool) => total + tool.usage, 0);
  }

  getAverageAccuracy(): number {
    const availableTools = this.filteredTools().filter(tool => tool.status === 'available' || tool.status === 'beta');
    if (availableTools.length === 0) return 0;
    
    const totalAccuracy = availableTools.reduce((total, tool) => total + tool.accuracy, 0);
    return Math.round(totalAccuracy / availableTools.length);
  }

  useTool(tool: AITool): void {
    // Set active tool
    this.activeTool.set(tool.id);
    
    // Track tool usage
    this.trackToolUsage(tool);
    
    // Handle different tool actions based on tool type
    switch (tool.category) {
      case 'content':
        this.handleContentTool(tool);
        break;
      case 'seo':
        this.handleSEOTool(tool);
        break;
      case 'analytics':
        this.handleAnalyticsTool(tool);
        break;
      case 'optimization':
        this.handleOptimizationTool(tool);
        break;
      default:
        this.toastService.showInfo(`Opening ${tool.name}...`);
    }
    
    // Clear active tool after a delay
    setTimeout(() => {
      this.activeTool.set(null);
    }, 2000);
  }

  trackToolUsage(tool: AITool): void {
    // Update the tool usage count
    const updatedTools = this.aiTools().map(t => 
      t.id === tool.id ? { ...t, usage: t.usage + 1 } : t
    );
    this.aiTools.set(updatedTools);
    
    // Show usage confirmation
    this.toastService.showSuccess(`Tool usage tracked: ${tool.name} (${tool.usage + 1} uses today)`);
  }

  handleContentTool(tool: AITool): void {
    this.showContentGenerator.set(true);
  }

  handleSEOTool(tool: AITool): void {
    this.showSEOOptimizer.set(true);
  }

  handleAnalyticsTool(tool: AITool): void {
    this.showContentAnalyzer.set(true);
  }

  handleOptimizationTool(tool: AITool): void {
    this.showComingSoon(tool);
  }

  showComingSoon(tool: AITool): void {
    this.toastService.showInfo(`${tool.name} will be available soon! We're working hard to bring you this feature.`);
  }

  showToolDetails(tool: AITool): void {
    const details = `
      ${tool.name}
      
      Category: ${tool.category.charAt(0).toUpperCase() + tool.category.slice(1)}
      Status: ${tool.status.charAt(0).toUpperCase() + tool.status.slice(1)}
      Usage Today: ${tool.usage} times
      Accuracy: ${tool.accuracy}%
      
      ${tool.description}
      
      ${tool.status === 'available' ? 'This tool is ready to use!' : 
        tool.status === 'beta' ? 'This tool is in beta testing. Please report any issues.' : 
        'This tool is under development and will be available soon.'}
    `;
    
    this.toastService.showInfo(details);
  }

  scrollToContentGeneration(): void {
    // Scroll to the content generation section
    const contentSection = document.querySelector('.bg-gradient-to-r.from-blue-600');
    if (contentSection) {
      contentSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  closeContentGenerator(): void {
    this.showContentGenerator.set(false);
  }

  closeSEOOptimizer(): void {
    this.showSEOOptimizer.set(false);
  }

  closeContentAnalyzer(): void {
    this.showContentAnalyzer.set(false);
  }
}
