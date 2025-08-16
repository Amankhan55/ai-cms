import { Component, inject, type OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ContentService, type Content } from '../../../core/services/content.service';
import { ToastService } from '../../../shared/components/toast/toast.service';

interface ContentEdit {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  status: 'draft' | 'published' | 'archived';
  category: string;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  slug: string;
  featuredImage?: string | undefined;
  publishedAt?: Date | undefined;
  scheduledAt?: Date | undefined;
}

@Component({
  selector: 'app-content-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="p-6 bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-900 dark:via-gray-800/30 dark:to-gray-700/30 min-h-screen transition-colors duration-300">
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
              <h1 class="text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-2 transition-colors duration-300">Edit Content</h1>
              <p class="text-gray-600 dark:text-gray-300 transition-colors duration-300">Update and refine your content with AI assistance</p>
            </div>
            <div class="flex space-x-3">
              <button
                (click)="saveDraft()"
                [disabled]="isSaving()"
                class="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
              >
                @if (isSaving()) {
                  <svg class="animate-spin w-4 h-4 inline mr-2" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                } @else {
                  Save Draft
                }
              </button>
              <button
                (click)="updateContent()"
                [disabled]="contentForm.invalid || isUpdating()"
                class="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                @if (isUpdating()) {
                  <svg class="animate-spin w-4 h-4 inline mr-2" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Updating...
                } @else {
                  Update Content
                }
              </button>
            </div>
          </div>
        </div>

        <!-- Content Form -->
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <!-- Main Content Editor -->
          <div class="lg:col-span-3">
            <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
              <form [formGroup]="contentForm" class="space-y-6">
                <!-- Title -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Content Title *</label>
                  <input
                    type="text"
                    formControlName="title"
                    class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-lg font-medium text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm"
                    placeholder="Enter your content title..."
                  />
                </div>

                <!-- Excerpt -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Excerpt</label>
                  <textarea
                    formControlName="excerpt"
                    rows="3"
                    class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm"
                    placeholder="Brief description of your content..."
                  ></textarea>
                </div>

                <!-- Content Editor -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Content *</label>
                  <div class="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden transition-colors duration-300">
                    <!-- Enhanced Toolbar -->
                    <div class="bg-gray-50 dark:bg-gray-700 border-b border-gray-300 dark:border-gray-600 p-3 transition-colors duration-300">
                      <div class="flex items-center space-x-1">
                        <!-- Text Formatting -->
                        <div class="flex items-center space-x-1 mr-3">
                          <button 
                            type="button" 
                            (click)="insertText('**', '**')"
                            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200"
                            title="Bold (Ctrl+B)"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 12h8a4 4 0 100-8H6v8zm0 0v4a4 4 0 004 4h4"></path>
                            </svg>
                          </button>
                          <button 
                            type="button" 
                            (click)="insertText('*', '*')"
                            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200"
                            title="Italic (Ctrl+I)"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
                            </svg>
                          </button>
                          <button 
                            type="button" 
                            (click)="insertInlineCode()"
                            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200"
                            title="Inline Code"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
                            </svg>
                          </button>
                        </div>

                        <div class="w-px h-6 bg-gray-300 dark:bg-gray-600"></div>

                        <!-- Headings -->
                        <div class="flex items-center space-x-1 mr-3">
                          <button 
                            type="button" 
                            (click)="insertHeading('# ')"
                            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200"
                            title="Heading 1"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                            </svg>
                          </button>
                          <button 
                            type="button" 
                            (click)="insertHeading('## ')"
                            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200"
                            title="Heading 2"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16"></path>
                            </svg>
                          </button>
                        </div>

                        <div class="w-px h-6 bg-gray-300 dark:bg-gray-600"></div>

                        <!-- Lists -->
                        <div class="flex items-center space-x-1 mr-3">
                          <button 
                            type="button" 
                            (click)="insertText('- ', '')"
                            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200"
                            title="Bullet List"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                            </svg>
                          </button>
                          <button 
                            type="button" 
                            (click)="insertText('1. ', '')"
                            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200"
                            title="Numbered List"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v13a2 2 0 01-2 2h-3l-4 4z"></path>
                            </svg>
                          </button>
                        </div>

                        <div class="w-px h-6 bg-gray-300 dark:bg-gray-600"></div>

                        <!-- Links and Media -->
                        <div class="flex items-center space-x-1 mr-3">
                          <button 
                            type="button" 
                            (click)="insertLink()"
                            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200"
                            title="Insert Link"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
                            </svg>
                          </button>
                          <button 
                            type="button" 
                            (click)="insertImage()"
                            class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200"
                            title="Insert Image"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                          </button>
                        </div>

                        <div class="w-px h-6 bg-gray-300 dark:bg-gray-600"></div>

                        <!-- View Mode Toggle -->
                        <div class="flex items-center space-x-1">
                          <button 
                            type="button" 
                            (click)="toggleViewMode()"
                            [class]="viewMode() === 'edit' ? 'p-2 text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20 rounded transition-colors duration-200' : 'p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors duration-200'"
                            title="Toggle View Mode"
                          >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    <!-- Editor/Preview Area -->
                    @if (viewMode() === 'edit') {
                      <div>
                        <textarea
                          formControlName="content"
                          rows="20"
                          class="w-full p-4 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none resize-none bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm font-mono text-sm leading-relaxed"
                          placeholder="Start writing your content here... You can use markdown formatting."
                          (keydown)="handleKeydown($event)"
                          (input)="onContentChange()"
                        ></textarea>
                        
                        <!-- Editor Footer -->
                        <div class="bg-gray-50 dark:bg-gray-800 border-t border-gray-300 dark:border-gray-600 px-4 py-2 flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">
                          <div class="flex items-center space-x-4">
                            <span>Words: {{ getWordCount() }}</span>
                            <span>Characters: {{ getCharacterCount() }}</span>
                            <span>Lines: {{ getLineCount() }}</span>
                          </div>
                          <div class="flex items-center space-x-2">
                            @if (autoSaveTimer) {
                              <span class="text-blue-600 dark:text-blue-400">Auto-saving...</span>
                            } @else if (lastSavedContent() !== contentForm.get('content')?.value) {
                              <span class="text-yellow-600 dark:text-yellow-400">Unsaved changes</span>
                            } @else {
                              <span class="text-green-600 dark:text-green-400">All changes saved</span>
                            }
                          </div>
                        </div>
                      </div>
                    } @else {
                      <div class="w-full p-4 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm min-h-[500px] prose prose-sm dark:prose-invert max-w-none">
                        <div [innerHTML]="getMarkdownPreview()" class="markdown-preview"></div>
                      </div>
                    }
                  </div>
                </div>

                <!-- Featured Image -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Featured Image</label>
                  @if (content()?.featuredImage) {
                    <div class="mb-4">
                      <img [src]="content()?.featuredImage" [alt]="content()?.title" class="w-32 h-24 object-cover rounded-lg">
                    </div>
                  }
                  <div class="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors duration-200 bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm">
                    <svg class="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">Upload a new image or keep the existing one</p>
                    <button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200">
                      Choose New Image
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Content Settings -->
            <div class="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] group">
              <div class="flex items-center mb-6">
                <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-3 group-hover:scale-110 transition-transform duration-300">
                  <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                </div>
                <h3 class="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-300">Content Settings</h3>
              </div>
              
              <div class="space-y-5">
                <!-- Status -->
                <div class="group/item">
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300 group-hover/item:text-blue-600 dark:group-hover/item:text-blue-400">Status</label>
                  <div class="relative">
                    <select
                      formControlName="status"
                      class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm hover:border-gray-300 dark:hover:border-gray-500"
                    >
                      <option value="draft" class="py-2">📝 Draft</option>
                      <option value="published" class="py-2">✅ Published</option>
                      <option value="archived" class="py-2">📁 Archived</option>
                    </select>
                    <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg class="w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                      </svg>
                    </div>
                  </div>
                </div>
                
                <!-- Category -->
                <div class="group/item">
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300 group-hover/item:text-blue-600 dark:group-hover/item:text-blue-400">Category</label>
                  <div class="relative">
                    <select
                      formControlName="category"
                      class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm hover:border-gray-300 dark:hover:border-gray-500"
                    >
                      <option value="" class="py-2">🎯 Select Category</option>
                      <option value="technology" class="py-2">💻 Technology</option>
                      <option value="marketing" class="py-2">📢 Marketing</option>
                      <option value="business" class="py-2">💼 Business</option>
                      <option value="design" class="py-2">🎨 Design</option>
                      <option value="ai" class="py-2">🤖 Artificial Intelligence</option>
                      <option value="content" class="py-2">📝 Content Marketing</option>
                    </select>
                    <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg class="w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                      </svg>
                    </div>
                  </div>
                </div>

                <!-- Tags -->
                <div class="group/item">
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300 group-hover/item:text-blue-600 dark:group-hover/item:text-blue-400">Tags</label>
                  <div class="relative">
                    <input
                      type="text"
                      formControlName="tags"
                      class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm hover:border-gray-300 dark:hover:border-gray-500"
                      placeholder="Enter tags separated by commas..."
                    />
                    <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <svg class="w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                      </svg>
                    </div>
                  </div>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Use commas to separate multiple tags</p>
                </div>
              </div>
            </div>

            <!-- SEO Settings -->
            <div class="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] group">
              <div class="flex items-center mb-6">
                <div class="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-3 group-hover:scale-110 transition-transform duration-300">
                  <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                  </svg>
                </div>
                <h3 class="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-300">SEO Settings</h3>
              </div>
              
              <div class="space-y-5">
                <div class="group/item">
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300 group-hover/item:text-green-600 dark:group-hover/item:text-green-400">Meta Title</label>
                  <input
                    type="text"
                    formControlName="metaTitle"
                    class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm hover:border-gray-300 dark:hover:border-gray-500"
                    placeholder="SEO optimized title..."
                  />
                  <div class="flex items-center justify-between mt-1">
                    <span class="text-xs text-gray-500 dark:text-gray-400">Recommended: 50-60 characters</span>
                    <span class="text-xs font-medium" [class]="getMetaTitleLength() > 60 ? 'text-red-500' : getMetaTitleLength() > 50 ? 'text-yellow-500' : 'text-green-500'">
                      {{ getMetaTitleLength() }}/60
                    </span>
                  </div>
                </div>
                
                <div class="group/item">
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300 group-hover/item:text-green-600 dark:group-hover/item:text-green-400">Meta Description</label>
                  <textarea
                    formControlName="metaDescription"
                    rows="3"
                    class="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm hover:border-gray-300 dark:hover:border-gray-500 resize-none"
                    placeholder="Meta description for search engines..."
                  ></textarea>
                  <div class="flex items-center justify-between mt-1">
                    <span class="text-xs text-gray-500 dark:text-gray-400">Recommended: 150-160 characters</span>
                    <span class="text-xs font-medium" [class]="getMetaDescriptionLength() > 160 ? 'text-red-500' : getMetaDescriptionLength() > 150 ? 'text-yellow-500' : 'text-green-500'">
                      {{ getMetaDescriptionLength() }}/160
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- AI Assistance -->
            <div class="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 rounded-2xl shadow-2xl p-6 text-white relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
              <!-- Background Pattern -->
              <div class="absolute inset-0 bg-gradient-to-br from-white/5 to-white/10 opacity-50 group-hover:opacity-70 transition-opacity duration-300"></div>
              
              <div class="relative z-10">
                <div class="flex items-center mb-6">
                  <div class="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-300">
                    <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                    </svg>
                  </div>
                  <h3 class="text-xl font-bold text-white transition-colors duration-300">AI Assistance</h3>
                </div>
                
                <div class="space-y-3">
                  <button
                    (click)="improveContent()"
                    class="w-full p-4 bg-white/15 backdrop-blur-sm rounded-xl hover:bg-white/25 transition-all duration-200 text-left group/btn hover:scale-105"
                  >
                    <div class="flex items-center justify-between">
                      <div>
                        <div class="font-semibold text-white mb-1">Improve Content</div>
                        <div class="text-sm text-blue-100 opacity-90">AI-powered content enhancement</div>
                      </div>
                      <div class="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover/btn:scale-110 transition-transform duration-200">
                        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                        </svg>
                      </div>
                    </div>
                  </button>
                  
                  <button
                    (click)="generateSEO()"
                    class="w-full p-4 bg-white/15 backdrop-blur-sm rounded-xl hover:bg-white/25 transition-all duration-200 text-left group/btn hover:scale-105"
                  >
                    <div class="flex items-center justify-between">
                      <div>
                        <div class="font-semibold text-white mb-1">Generate SEO</div>
                        <div class="text-sm text-blue-100 opacity-90">AI SEO optimization</div>
                      </div>
                      <div class="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover/btn:scale-110 transition-transform duration-200">
                        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                        </svg>
                      </div>
                    </div>
                  </button>
                  
                  <button
                    (click)="suggestTags()"
                    class="w-full p-4 bg-white/15 backdrop-blur-sm rounded-xl hover:bg-white/25 transition-all duration-200 text-left group/btn hover:scale-105"
                  >
                    <div class="flex items-center justify-between">
                      <div>
                        <div class="font-semibold text-white mb-1">Suggest Tags</div>
                        <div class="text-sm text-blue-100 opacity-90">AI tag recommendations</div>
                      </div>
                      <div class="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover/btn:scale-110 transition-transform duration-200">
                        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                        </svg>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <!-- Content Statistics -->
            <div class="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] group">
              <div class="flex items-center mb-6">
                <div class="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mr-3 group-hover:scale-110 transition-transform duration-300">
                  <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                </div>
                <h3 class="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-300">Content Stats</h3>
              </div>
              
              <div class="space-y-4">
                <div class="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border border-purple-200/50 dark:border-purple-700/30">
                  <div class="flex items-center">
                    <div class="w-8 h-8 bg-purple-100 dark:bg-purple-800/50 rounded-lg flex items-center justify-center mr-3">
                      <svg class="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v13a2 2 0 01-2 2h-3l-4 4z"></path>
                      </svg>
                    </div>
                    <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Words</span>
                  </div>
                  <span class="text-lg font-bold text-purple-600 dark:text-purple-400">{{ getWordCount() }}</span>
                </div>
                
                <div class="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200/50 dark:border-blue-700/30">
                  <div class="flex items-center">
                    <div class="w-8 h-8 bg-blue-100 dark:bg-blue-800/50 rounded-lg flex items-center justify-center mr-3">
                      <svg class="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                      </svg>
                    </div>
                    <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Characters</span>
                  </div>
                  <span class="text-lg font-bold text-blue-600 dark:text-blue-400">{{ getCharacterCount() }}</span>
                </div>
                
                <div class="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200/50 dark:border-green-700/30">
                  <div class="flex items-center">
                    <div class="w-8 h-8 bg-green-100 dark:bg-green-800/50 rounded-lg flex items-center justify-center mr-3">
                      <svg class="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16"></path>
                      </svg>
                    </div>
                    <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Lines</span>
                  </div>
                  <span class="text-lg font-bold text-green-600 dark:text-green-400">{{ getLineCount() }}</span>
                </div>
              </div>
            </div>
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
          <p class="text-gray-500 dark:text-gray-400 mb-6 transition-colors duration-300">The content you're trying to edit doesn't exist or has been removed.</p>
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
    
    .markdown-preview {
      line-height: 1.6;
      color: #374151;
    }
    
    .markdown-preview h1,
    .markdown-preview h2,
    .markdown-preview h3 {
      color: #111827;
      font-weight: 700;
      margin-top: 1.5rem;
      margin-bottom: 1rem;
    }
    
    .markdown-preview h1 {
      font-size: 1.875rem;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 0.5rem;
    }
    
    .markdown-preview h2 {
      font-size: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 0.25rem;
    }
    
    .markdown-preview h3 {
      font-size: 1.25rem;
    }
    
    .markdown-preview p {
      margin-bottom: 1rem;
    }
    
    .markdown-preview ul,
    .markdown-preview ol {
      margin-bottom: 1rem;
      padding-left: 1.5rem;
    }
    
    .markdown-preview li {
      margin-bottom: 0.5rem;
    }
    
    .markdown-preview blockquote {
      border-left: 4px solid #3b82f6;
      padding-left: 1rem;
      margin: 1.5rem 0;
      font-style: italic;
      color: #6b7280;
      background-color: #f9fafb;
      padding: 1rem;
      border-radius: 0.375rem;
    }
    
    .markdown-preview code {
      background-color: #f3f4f6;
      padding: 0.25rem 0.5rem;
      border-radius: 0.375rem;
      font-size: 0.875rem;
      color: #dc2626;
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    }
    
    .markdown-preview pre {
      background-color: #1f2937;
      color: #f9fafb;
      padding: 1rem;
      border-radius: 0.5rem;
      overflow-x: auto;
      margin: 1.5rem 0;
    }
    
    .markdown-preview pre code {
      background-color: transparent;
      color: inherit;
      padding: 0;
    }
    
    .markdown-preview a {
      color: #3b82f6;
      text-decoration: underline;
    }
    
    .markdown-preview a:hover {
      color: #2563eb;
    }
    
    .markdown-preview img {
      max-width: 100%;
      height: auto;
      border-radius: 0.5rem;
      margin: 1rem 0;
    }
    
    .markdown-preview table {
      width: 100%;
      border-collapse: collapse;
      margin: 1rem 0;
    }
    
    .markdown-preview th,
    .markdown-preview td {
      border: 1px solid #e5e7eb;
      padding: 0.5rem;
      text-align: left;
    }
    
    .markdown-preview th {
      background-color: #f9fafb;
      font-weight: 600;
    }
    
    /* Dark mode styles */
    .dark .markdown-preview {
      color: #d1d5db;
    }
    
    .dark .markdown-preview h1,
    .dark .markdown-preview h2,
    .dark .markdown-preview h3 {
      color: #f9fafb;
      border-bottom-color: #4b5563;
    }
    
    .dark .markdown-preview blockquote {
      background-color: #374151;
      border-left-color: #60a5fa;
      color: #9ca3af;
    }
    
    .dark .markdown-preview code {
      background-color: #4b5563;
      color: #fbbf24;
    }
    
    .dark .markdown-preview pre {
      background-color: #111827;
    }
    
    .dark .markdown-preview th {
      background-color: #374151;
      border-color: #4b5563;
    }
    
    .dark .markdown-preview td {
      border-color: #4b5563;
    }
    
    /* Editor enhancements */
    textarea:focus {
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
    
    .toolbar-button:active {
      transform: scale(0.95);
    }
    
    /* Auto-save indicator */
    .auto-save-indicator {
      transition: all 0.3s ease;
    }
  `]
})
export class ContentEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private contentService = inject(ContentService);
  private toastService = inject(ToastService);

  content = signal<ContentEdit | null>(null);
  isLoading = signal(true);
  isSaving = signal(false);
  isUpdating = signal(false);
  contentForm: FormGroup;
  viewMode = signal<'edit' | 'preview'>('edit');
  autoSaveTimer: any;
  lastSavedContent = signal<string>('');

  constructor() {
    this.contentForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(10)]],
      excerpt: ['', [Validators.maxLength(200)]],
      content: ['', [Validators.required, Validators.minLength(100)]],
      status: ['draft'],
      category: [''],
      tags: [''],
      metaTitle: [''],
      metaDescription: [''],
      slug: [''],
      scheduledAt: ['']
    });
  }

  ngOnInit(): void {
    const contentId = this.route.snapshot.paramMap.get('id');
    if (contentId) {
      this.loadContent(contentId);
    } else {
      this.toastService.showError('Content ID is required');
      this.router.navigate(['/content']);
    }
  }

  private loadContent(id: string): void {
    this.isLoading.set(true);
    this.contentService.getContent(id).subscribe({
      next: (response) => {
        const content = response.content;
        const contentEdit: ContentEdit = {
          id: content._id || '',
          title: content.title,
          excerpt: content.excerpt || '',
          content: content.content,
          status: content.status,
          category: content.categories?.[0] || '',
          tags: content.tags || [],
          metaTitle: content.seo?.metaTitle || '',
          metaDescription: content.seo?.metaDescription || '',
          slug: content.slug || '',
          featuredImage: content.featuredImage?.url,
          publishedAt: content.publishedAt,
          scheduledAt: content.scheduledFor
        };

        this.content.set(contentEdit);
        this.contentForm.patchValue({
          ...contentEdit,
          tags: contentEdit.tags.join(', ')
        });
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading content:', error);
        this.toastService.showError('Failed to load content');
        this.isLoading.set(false);
      }
    });
  }

  saveDraft(): void {
    if (this.contentForm.valid) {
      this.isSaving.set(true);
      const formData = this.prepareFormData();
      formData.status = 'draft';

      this.contentService.updateContent(this.content()!.id, formData).subscribe({
        next: (response) => {
          this.toastService.showSuccess('Draft saved successfully!');
          this.isSaving.set(false);
        },
        error: (error) => {
          console.error('Error saving draft:', error);
          this.toastService.showError('Failed to save draft');
          this.isSaving.set(false);
        }
      });
    }
  }

  updateContent(): void {
    if (this.contentForm.valid) {
      this.isUpdating.set(true);
      const formData = this.prepareFormData();

      this.contentService.updateContent(this.content()!.id, formData).subscribe({
        next: (response) => {
          this.toastService.showSuccess('Content updated successfully!');
          this.router.navigate(['/content']);
        },
        error: (error) => {
          console.error('Error updating content:', error);
          this.toastService.showError('Failed to update content');
          this.isUpdating.set(false);
        }
      });
    }
  }

  private prepareFormData(): any {
    const formValue = this.contentForm.value;
    return {
      title: formValue.title,
      excerpt: formValue.excerpt,
      content: formValue.content,
      status: formValue.status,
      categories: formValue.category ? [formValue.category] : [],
      tags: formValue.tags ? formValue.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag) : [],
      seo: {
        metaTitle: formValue.metaTitle,
        metaDescription: formValue.metaDescription
      },
      scheduledFor: formValue.scheduledAt
    };
  }

  improveContent(): void {
    this.toastService.showInfo('AI is analyzing and improving your content...');
    // TODO: Implement AI content improvement
  }

  generateSEO(): void {
    this.toastService.showInfo('AI is generating SEO suggestions...');
    // TODO: Implement AI SEO generation
  }

  suggestTags(): void {
    this.toastService.showInfo('AI is suggesting relevant tags...');
    // TODO: Implement AI tag suggestions
  }

  goBack(): void {
    this.router.navigate(['/content']);
  }

  insertText(prefix: string, suffix: string): void {
    const textarea = document.querySelector('textarea[formControlName="content"]') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = this.contentForm.get('content')?.value || '';
      const before = text.substring(0, start);
      const selection = text.substring(start, end);
      const after = text.substring(end);
      
      const newText = before + prefix + selection + suffix + after;
      this.contentForm.get('content')?.setValue(newText);
      
      // Set cursor position after the inserted text
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + prefix.length, start + prefix.length + selection.length);
      }, 0);
    }
  }

  insertHeading(level: string): void {
    const textarea = document.querySelector('textarea[formControlName="content"]') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const text = this.contentForm.get('content')?.value || '';
      const before = text.substring(0, start);
      const after = text.substring(start);
      
      const newText = before + level + after;
      this.contentForm.get('content')?.setValue(newText);
      
      // Set cursor position after the heading
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + level.length, start + level.length);
      }, 0);
    }
  }

  insertLink(): void {
    const textarea = document.querySelector('textarea[formControlName="content"]') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = this.contentForm.get('content')?.value || '';
      const before = text.substring(0, start);
      const selection = text.substring(start, end);
      const after = text.substring(end);
      
      const linkText = selection || 'Link Text';
      const newText = before + `[${linkText}](https://example.com)` + after;
      this.contentForm.get('content')?.setValue(newText);
      
      // Set cursor position for editing the URL
      setTimeout(() => {
        textarea.focus();
        const urlStart = start + linkText.length + 3; // After "[Link Text]("
        textarea.setSelectionRange(urlStart, urlStart + 19); // Select "https://example.com"
      }, 0);
    }
  }

  insertImage(): void {
    const textarea = document.querySelector('textarea[formControlName="content"]') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const text = this.contentForm.get('content')?.value || '';
      const before = text.substring(0, start);
      const after = text.substring(start);
      
      const newText = before + '![Image Description](https://via.placeholder.com/150)' + after;
      this.contentForm.get('content')?.setValue(newText);
      
      // Set cursor position for editing the description
      setTimeout(() => {
        textarea.focus();
        const descStart = start + 2; // After "!["
        textarea.setSelectionRange(descStart, descStart + 18); // Select "Image Description"
      }, 0);
    }
  }

  insertInlineCode(): void {
    const textarea = document.querySelector('textarea[formControlName="content"]') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = this.contentForm.get('content')?.value || '';
      const before = text.substring(0, start);
      const selection = text.substring(start, end);
      const after = text.substring(end);
      
      const newText = before + '`' + selection + '`' + after;
      this.contentForm.get('content')?.setValue(newText);
      
      // Set cursor position for editing the code
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + 1, start + 1 + selection.length);
      }, 0);
    }
  }

  toggleViewMode(): void {
    this.viewMode.set(this.viewMode() === 'edit' ? 'preview' : 'edit');
  }

  getMarkdownPreview(): string {
    const content = this.contentForm.get('content')?.value || '';
    if (!content) return '<p class="text-gray-500 dark:text-gray-400 italic">No content to preview</p>';
    
    // Simple markdown to HTML conversion for preview
    return content
      .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold text-gray-900 dark:text-white mb-3">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm font-mono">$1</code>')
      .replace(/^- (.*$)/gim, '<li class="ml-4">$1</li>')
      .replace(/^1\. (.*$)/gim, '<li class="ml-4">$1</li>')
      .replace(/\n\n/g, '</p><p class="mb-3">')
      .replace(/^(.+)$/gm, '<p class="mb-3">$1</p>')
      .replace(/<p class="mb-3"><\/p>/g, '')
      .replace(/<p class="mb-3"><\/p>/g, '');
  }

  handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Tab') {
      event.preventDefault();
      const textarea = event.target as HTMLTextAreaElement;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = this.contentForm.get('content')?.value || '';
      
      const before = text.substring(0, start);
      const after = text.substring(end);
      
      this.contentForm.get('content')?.setValue(before + '  ' + after);
      
      // Set cursor position after the tab
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + 2, start + 2);
      }, 0);
    }
  }

  onContentChange(): void {
    this.lastSavedContent.set(this.contentForm.get('content')?.value || '');
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer);
    }
    this.autoSaveTimer = setTimeout(() => {
      this.isSaving.set(true);
      const formData = this.prepareFormData();
      formData.status = 'draft'; // Ensure it's a draft save
      this.contentService.updateContent(this.content()!.id, formData).subscribe({
        next: (response) => {
          this.toastService.showSuccess('Content auto-saved!');
          this.isSaving.set(false);
        },
        error: (error) => {
          console.error('Error auto-saving content:', error);
          this.toastService.showError('Failed to auto-save content');
          this.isSaving.set(false);
        }
      });
    }, 1000); // Auto-save every 1 second
  }

  getWordCount(): number {
    const content = this.contentForm.get('content')?.value || '';
    return content.split(/\s+/).filter((word: string) => word.length > 0).length;
  }

  getCharacterCount(): number {
    const content = this.contentForm.get('content')?.value || '';
    return content.length;
  }

  getLineCount(): number {
    const content = this.contentForm.get('content')?.value || '';
    return content.split('\n').filter((line: string) => line.length > 0).length;
  }

  getMetaTitleLength(): number {
    const title = this.contentForm.get('metaTitle')?.value || '';
    return title.length;
  }

  getMetaDescriptionLength(): number {
    const description = this.contentForm.get('metaDescription')?.value || '';
    return description.length;
  }
}
