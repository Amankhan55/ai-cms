import { Component, inject, type OnInit, signal, computed, type OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, catchError } from 'rxjs';
import { ThemeService } from '../../core/services/theme.service';
import { SettingsService, type SystemSettings, type UserSettings } from '../../core/services/settings.service';
import { ToastService } from '../../core/services/toast.service';

interface SettingSection {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  settings: Setting[];
}

interface Setting {
  id: string;
  name: string;
  description: string;
  type: 'toggle' | 'select' | 'input' | 'textarea';
  value: any;
  options?: string[];
  placeholder?: string;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-8 bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-900 dark:via-gray-800/30 dark:to-gray-700/30 min-h-screen transition-colors duration-300">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-3 transition-colors duration-300">
              Settings & Preferences
            </h1>
            <p class="text-lg text-gray-600 dark:text-gray-300 transition-colors duration-300">Customize your AI-CMS experience and manage your account</p>
          </div>
          <div class="flex items-center space-x-3">
            <button
              (click)="refreshAllSettings()"
              [disabled]="isLoading()"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center space-x-2"
              title="Refresh Settings"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
              </svg>
              <span>Refresh</span>
            </button>
            <div class="text-right">
              <p class="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-300">Last saved</p>
              <p class="text-sm font-medium text-gray-900 dark:text-gray-100 transition-colors duration-300">{{ getLastSavedTime() }}</p>
            </div>
            <div class="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>

      <!-- Settings Navigation -->
      <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 mb-8 transition-colors duration-300">
        <div class="flex flex-wrap gap-4">
          @for (section of settingSections(); track section.id) {
            <button
              (click)="selectSection(section.id)"
              [class]="selectedSection() === section.id ? 'bg-blue-600 text-white shadow-lg' : 'bg-white/70 dark:bg-gray-700/70 text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-600 hover:shadow-md'"
              class="px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center space-x-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="section.icon"></path>
              </svg>
              <span>{{ section.title }}</span>
            </button>
          }
        </div>
      </div>

      <!-- Settings Content -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Settings Form -->
        <div class="lg:col-span-2">
          @if (isLoading()) {
            <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-8 transition-colors duration-300">
              <div class="flex items-center justify-center py-12">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <span class="ml-3 text-lg text-gray-600 dark:text-gray-300">Loading settings...</span>
              </div>
            </div>
          } @else {
            @for (section of settingSections(); track section.id) {
              @if (selectedSection() === section.id) {
                <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-8 transition-colors duration-300">
                  <div class="flex items-center mb-6">
                    <div class="p-3 rounded-xl mr-4" [style.background]="section.color + '20'">
                      <svg class="w-6 h-6" [style.color]="section.color" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="section.icon"></path>
                      </svg>
                    </div>
                    <div>
                      <h2 class="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{{ section.title }}</h2>
                      <p class="text-gray-600 dark:text-gray-300 transition-colors duration-300">{{ section.description }}</p>
                    </div>
                  </div>

                  <div class="space-y-6">
                    @for (setting of section.settings; track setting.id) {
                      <div class="border-b border-gray-100 dark:border-gray-700 pb-6 last:border-b-0 transition-colors duration-300">
                        <div class="flex items-start justify-between mb-4">
                          <div class="flex-1">
                            <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2 transition-colors duration-300">{{ setting.name }}</h3>
                            <p class="text-gray-600 dark:text-gray-300 text-sm transition-colors duration-300">{{ setting.description }}</p>
                          </div>
                        </div>

                        <!-- Toggle Setting -->
                        @if (setting.type === 'toggle') {
                          <div class="flex items-center">
                            <button
                              (click)="toggleSetting(section.id, setting.id)"
                              [class]="setting.value ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'"
                              class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                            >
                              <span
                                [class]="setting.value ? 'translate-x-6' : 'translate-x-1'"
                                class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200"
                              ></span>
                            </button>
                            <span class="ml-3 text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">
                              {{ setting.value ? 'Enabled' : 'Disabled' }}
                            </span>
                          </div>
                        }

                        <!-- Select Setting -->
                        @if (setting.type === 'select') {
                          <select
                            [(ngModel)]="setting.value"
                            (change)="updateSetting(section.id, setting.id, setting.value)"
                            class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                          >
                            @for (option of setting.options; track option) {
                              <option [value]="option">{{ option }}</option>
                            }
                          </select>
                        }

                        <!-- Input Setting -->
                        @if (setting.type === 'input') {
                          <input
                            type="text"
                            [(ngModel)]="setting.value"
                            (blur)="updateSetting(section.id, setting.id, setting.value)"
                            [placeholder]="setting.placeholder"
                            class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                          />
                        }

                        <!-- Textarea Setting -->
                        @if (setting.type === 'textarea') {
                          <textarea
                            [(ngModel)]="setting.value"
                            (blur)="updateSetting(section.id, setting.id, setting.value)"
                            [placeholder]="setting.placeholder"
                            rows="4"
                            class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm resize-none"
                          ></textarea>
                        }
                      </div>
                    }
                  </div>

                  <!-- Save Button -->
                  <div class="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700 transition-colors duration-300">
                    <button
                      (click)="saveSettings(section.id)"
                      class="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
                    >
                      <svg class="w-6 h-6 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                      Save {{ section.title }} Settings
                    </button>
                  </div>
                </div>
              }
            }
          }
        </div>

        <!-- Settings Sidebar -->
        <div class="space-y-6">
          <!-- Quick Actions -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
            <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center transition-colors duration-300">
              <svg class="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
              Quick Actions
            </h3>
            <div class="space-y-3">
              <button 
                (click)="changePassword()"
                class="w-full text-left p-3 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-lg transition-colors duration-200 group"
              >
                <div class="flex items-center space-x-3">
                  <div class="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg group-hover:bg-blue-200 dark:group-hover:bg-blue-700 transition-colors duration-200">
                    <svg class="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">Change Password</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-300">Update your account security</p>
                  </div>
                </div>
              </button>

              <button 
                (click)="exportSettings()"
                class="w-full text-left p-3 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 rounded-lg transition-colors duration-200 group"
              >
                <div class="flex items-center space-x-3">
                  <div class="p-2 bg-green-100 dark:bg-green-800 rounded-lg group-hover:bg-green-200 dark:group-hover:bg-green-700 transition-colors duration-200">
                    <svg class="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path>
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">Export Settings</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-300">Backup your configuration</p>
                  </div>
                </div>
              </button>

              <button 
                (click)="resetToDefault()"
                class="w-full text-left p-3 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/40 rounded-lg transition-colors duration-200 group"
              >
                <div class="flex items-center space-x-3">
                  <div class="p-2 bg-purple-100 dark:bg-purple-800 rounded-lg group-hover:bg-purple-200 dark:group-hover:bg-purple-700 transition-colors duration-200">
                    <svg class="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">Reset to Default</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-300">Restore factory settings</p>
                  </div>
                </div>
              </button>

              <button 
                (click)="testSaveButton()"
                class="w-full text-left p-3 bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/40 rounded-lg transition-colors duration-200 group"
              >
                <div class="flex items-center space-x-3">
                  <div class="p-2 bg-orange-100 dark:bg-orange-800 rounded-lg group-hover:bg-orange-200 dark:group-hover:bg-orange-700 transition-colors duration-200">
                    <svg class="w-4 h-4 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"></path>
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">Test Save Button</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-300">Verify button clicks are working</p>
                  </div>
                </div>
              </button>

              <button 
                (click)="testDataBinding()"
                class="w-full text-left p-3 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg transition-colors duration-200 group"
              >
                <div class="flex items-center space-x-3">
                  <div class="p-2 bg-red-100 dark:bg-red-800 rounded-lg group-hover:bg-red-200 dark:group-hover:bg-red-700 transition-colors duration-200">
                    <svg class="w-4 h-4 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">Test Data Binding</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-300">Debug data binding issues</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <!-- System Status -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-bold text-gray-900 dark:text-white flex items-center transition-colors duration-300">
                <svg class="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                System Status
              </h3>
              <button
                (click)="refreshSystemStatus()"
                class="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors duration-200"
                title="Refresh Status"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                </svg>
              </button>
            </div>
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600 dark:text-gray-300 transition-colors duration-300">Database</span>
                <div class="flex items-center space-x-2">
                  <div class="w-2 h-2 rounded-full" [class]="systemStatus().database.status === 'connected' ? 'bg-green-400' : 'bg-red-400'"></div>
                  <span class="text-sm font-medium transition-colors duration-300" [class]="systemStatus().database.status === 'connected' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'">
                    {{ systemStatus().database.status === 'connected' ? 'Connected' : 'Disconnected' }}
                  </span>
                </div>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600 dark:text-gray-300 transition-colors duration-300">AI Services</span>
                <div class="flex items-center space-x-2">
                  <div class="w-2 h-2 rounded-full" [class]="systemStatus().ai.status === 'active' ? 'bg-green-400' : 'bg-red-400'"></div>
                  <span class="text-sm font-medium transition-colors duration-300" [class]="systemStatus().ai.status === 'active' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'">
                    {{ systemStatus().ai.status === 'active' ? 'Active' : 'Inactive' }}
                  </span>
                </div>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600 dark:text-gray-300 transition-colors duration-300">Storage</span>
                <div class="flex items-center space-x-2">
                  <div class="w-2 h-2 rounded-full" [class]="systemStatus().storage.status.includes('75') || systemStatus().storage.status.includes('80') || systemStatus().storage.status.includes('85') || systemStatus().storage.status.includes('90') ? 'bg-yellow-400' : 'bg-green-400'"></div>
                  <span class="text-sm font-medium transition-colors duration-300" [class]="systemStatus().storage.status.includes('75') || systemStatus().storage.status.includes('80') || systemStatus().storage.status.includes('85') || systemStatus().storage.status.includes('90') ? 'text-yellow-600 dark:text-yellow-400' : 'text-green-600 dark:text-green-400'">
                    {{ systemStatus().storage.status }} Used
                  </span>
                </div>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-gray-600 dark:text-gray-300 transition-colors duration-300">Performance</span>
                <div class="flex items-center space-x-2">
                  <div class="w-2 h-2 rounded-full" [class]="systemStatus().performance.status === 'optimal' ? 'bg-green-400' : 'bg-yellow-400'"></div>
                  <span class="text-sm font-medium transition-colors duration-300" [class]="systemStatus().performance.status === 'optimal' ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'">
                    {{ systemStatus().performance.status === 'optimal' ? 'Optimal' : 'Degraded' }}
                  </span>
                </div>
              </div>
              <div class="pt-2 border-t border-gray-100 dark:border-gray-700">
                <p class="text-xs text-gray-500 dark:text-gray-400 text-center">
                  Last updated: {{ systemStatus().database.lastCheck.toLocaleTimeString() }}
                </p>
              </div>
            </div>
          </div>

          <!-- Recent Changes -->
          <div class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-6 transition-colors duration-300">
            <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center transition-colors duration-300">
              <svg class="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Recent Changes
            </h3>
            <div class="space-y-3">
              <div class="text-sm">
                <p class="font-medium text-gray-900 dark:text-white transition-colors duration-300">AI Model Updated</p>
                <p class="text-gray-500 dark:text-gray-400 transition-colors duration-300">2 hours ago</p>
              </div>
              <div class="text-sm">
                <p class="font-medium text-gray-900 dark:text-white transition-colors duration-300">Security Settings</p>
                <p class="text-gray-500 dark:text-gray-400 transition-colors duration-300">1 day ago</p>
              </div>
              <div class="text-sm">
                <p class="font-medium text-gray-900 dark:text-white transition-colors duration-300">Theme Changed</p>
                <p class="text-gray-500 dark:text-gray-400 transition-colors duration-300">3 days ago</p>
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
export class SettingsComponent implements OnInit, OnDestroy {
  private themeService = inject(ThemeService);
  private settingsService = inject(SettingsService);
  private toastService = inject(ToastService);
  private destroy$ = new Subject<void>();

  selectedSection = signal('general');
  isLoading = signal(false);
  systemStatus = signal({
    database: { status: 'connected', lastCheck: new Date() },
    ai: { status: 'active', lastCheck: new Date() },
    storage: { status: '75%', lastCheck: new Date() },
    performance: { status: 'optimal', lastCheck: new Date() }
  });
  
  settingSections = signal<SettingSection[]>([
    {
      id: 'general',
      title: 'General',
      description: 'Basic application settings and preferences',
      icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z',
      color: '#3B82F6',
      settings: [
        {
          id: 'theme',
          name: 'Theme',
          description: 'Choose your preferred color scheme',
          type: 'select',
          value: 'Light',
          options: ['Light', 'Dark', 'Auto']
        },
        {
          id: 'language',
          name: 'Language',
          description: 'Select your preferred language',
          type: 'select',
          value: 'English',
          options: ['English', 'Spanish', 'French', 'German']
        },
        {
          id: 'timezone',
          name: 'Timezone',
          description: 'Set your local timezone',
          type: 'select',
          value: 'UTC',
          options: ['UTC', 'EST', 'PST', 'GMT']
        },
        {
          id: 'dateFormat',
          name: 'Date Format',
          description: 'Choose your preferred date format',
          type: 'select',
          value: 'MM/DD/YYYY',
          options: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD', 'DD.MM.YYYY']
        },
        {
          id: 'timeFormat',
          name: 'Time Format',
          description: 'Choose your preferred time format',
          type: 'select',
          value: '12h',
          options: ['12h', '24h']
        }
      ]
    },
    {
      id: 'content',
      title: 'Content',
      description: 'Content management and editor preferences',
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      color: '#10B981',
      settings: [
        {
          id: 'autoSave',
          name: 'Auto Save',
          description: 'Automatically save content while editing',
          type: 'toggle',
          value: true
        },
        {
          id: 'autoSaveInterval',
          name: 'Auto Save Interval',
          description: 'How often to auto-save content (seconds)',
          type: 'select',
          value: '30',
          options: ['15', '30', '60', '120', '300']
        },
        {
          id: 'defaultStatus',
          name: 'Default Content Status',
          description: 'Default status for new content',
          type: 'select',
          value: 'draft',
          options: ['draft', 'published', 'scheduled']
        },
        {
          id: 'allowComments',
          name: 'Allow Comments',
          description: 'Enable comments on published content',
          type: 'toggle',
          value: true
        },
        {
          id: 'moderateComments',
          name: 'Moderate Comments',
          description: 'Require approval before publishing comments',
          type: 'toggle',
          value: true
        },
        {
          id: 'seoEnabled',
          name: 'SEO Features',
          description: 'Enable SEO optimization tools',
          type: 'toggle',
          value: true
        }
      ]
    },
    {
      id: 'ai',
      title: 'AI Settings',
      description: 'Configure AI-powered features and models',
      icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
      color: '#8B5CF6',
      settings: [
        {
          id: 'ai_enabled',
          name: 'Enable AI Features',
          description: 'Turn on AI-powered content analysis and generation',
          type: 'toggle',
          value: true
        },
        {
          id: 'ai_model',
          name: 'AI Model',
          description: 'Choose the AI model for content generation',
          type: 'select',
          value: 'GPT-4',
          options: ['GPT-3.5', 'GPT-4', 'Claude', 'Custom']
        },
        {
          id: 'ai_accuracy',
          name: 'AI Accuracy Threshold',
          description: 'Minimum accuracy required for AI suggestions',
          type: 'select',
          value: '85%',
          options: ['70%', '80%', '85%', '90%', '95%']
        },
        {
          id: 'ai_rateLimit',
          name: 'AI Rate Limit',
          description: 'Maximum AI requests per hour',
          type: 'select',
          value: '1000',
          options: ['100', '500', '1000', '2000', '5000']
        },
        {
          id: 'ai_costTracking',
          name: 'AI Cost Tracking',
          description: 'Track and display AI usage costs',
          type: 'toggle',
          value: true
        }
      ]
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Manage your notification preferences',
      icon: 'M15 17h5l-5 5v-5zM4.19 4.47A3 3 0 016.28 3H12a3 3 0 013 3v1H6.28a3 3 0 00-2.09.47L2.5 5.5A2 2 0 004.19 4.47zM4.19 19.53A3 3 0 016.28 21H12a3 3 0 003-3v-1H6.28a3 3 0 00-2.09.47L2.5 18.5A2 2 0 004.19 19.53z',
      color: '#F59E0B',
      settings: [
        {
          id: 'email_notifications',
          name: 'Email Notifications',
          description: 'Receive notifications via email',
          type: 'toggle',
          value: true
        },
        {
          id: 'push_notifications',
          name: 'Push Notifications',
          description: 'Receive browser push notifications',
          type: 'toggle',
          value: false
        },
        {
          id: 'sms_notifications',
          name: 'SMS Notifications',
          description: 'Receive notifications via SMS',
          type: 'toggle',
          value: false
        },
        {
          id: 'content_updates',
          name: 'Content Updates',
          description: 'Notify when content is updated',
          type: 'toggle',
          value: true
        },
        {
          id: 'system_updates',
          name: 'System Updates',
          description: 'Notify about system updates and maintenance',
          type: 'toggle',
          value: true
        },
        {
          id: 'marketing',
          name: 'Marketing Communications',
          description: 'Receive marketing and promotional emails',
          type: 'toggle',
          value: false
        },
        {
          id: 'notification_frequency',
          name: 'Notification Frequency',
          description: 'How often to send notifications',
          type: 'select',
          value: 'Daily',
          options: ['Immediate', 'Hourly', 'Daily', 'Weekly']
        }
      ]
    },
    {
      id: 'security',
      title: 'Security',
      description: 'Manage your account security settings',
      icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
      color: '#EF4444',
      settings: [
        {
          id: 'two_factor',
          name: 'Two-Factor Authentication',
          description: 'Enable additional security for your account',
          type: 'toggle',
          value: false
        },
        {
          id: 'session_timeout',
          name: 'Session Timeout',
          description: 'Automatically log out after inactivity',
          type: 'select',
          value: '30 minutes',
          options: ['15 minutes', '30 minutes', '1 hour', '4 hours', 'Never']
        },
        {
          id: 'login_notifications',
          name: 'Login Notifications',
          description: 'Get notified of new login attempts',
          type: 'toggle',
          value: true
        },
        {
          id: 'password_policy',
          name: 'Password Policy',
          description: 'Enforce strong password requirements',
          type: 'toggle',
          value: true
        },
        {
          id: 'max_login_attempts',
          name: 'Max Login Attempts',
          description: 'Maximum failed login attempts before lockout',
          type: 'select',
          value: '5',
          options: ['3', '5', '10', '15']
        }
      ]
    },
    {
      id: 'backup',
      title: 'Backup & Recovery',
      description: 'Configure backup and recovery settings',
      icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12',
      color: '#06B6D4',
      settings: [
        {
          id: 'auto_backup',
          name: 'Auto Backup',
          description: 'Automatically create backups',
          type: 'toggle',
          value: true
        },
        {
          id: 'backup_frequency',
          name: 'Backup Frequency',
          description: 'How often to create backups',
          type: 'select',
          value: 'daily',
          options: ['hourly', 'daily', 'weekly', 'monthly']
        },
        {
          id: 'backup_retention',
          name: 'Backup Retention',
          description: 'How long to keep backups (days)',
          type: 'select',
          value: '30',
          options: ['7', '15', '30', '60', '90', '365']
        },
        {
          id: 'include_files',
          name: 'Include Files',
          description: 'Include uploaded files in backups',
          type: 'toggle',
          value: true
        },
        {
          id: 'include_database',
          name: 'Include Database',
          description: 'Include database in backups',
          type: 'toggle',
          value: true
        },
        {
          id: 'compression',
          name: 'Compress Backups',
          description: 'Compress backup files to save space',
          type: 'toggle',
          value: true
        }
      ]
    }
  ]);

  ngOnInit(): void {
    // Initialize theme setting from service
    this.initializeThemeSetting();
    this.loadSettings();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeThemeSetting(): void {
    console.log('=== initializeThemeSetting called ===');
    try {
      const currentTheme = this.themeService.getTheme();
      console.log('Current theme from service:', currentTheme);
      
      // Find the theme setting and update it
      const updatedSections = this.settingSections().map(section => {
        if (section.id === 'general') {
          return {
            ...section,
            settings: section.settings.map(setting => {
              if (setting.id === 'theme') {
                const newValue = currentTheme === 'dark' ? 'Dark' : currentTheme === 'light' ? 'Light' : 'Auto';
                console.log(`Updating theme setting from ${setting.value} to ${newValue}`);
                return { ...setting, value: newValue };
              }
              return setting;
            })
          };
        }
        return section;
      });
      
      console.log('Updating settingSections with theme:', updatedSections);
      this.settingSections.set(updatedSections);
      console.log('Theme setting initialized successfully');
    } catch (error) {
      console.error('Error initializing theme setting:', error);
    }
    console.log('=== initializeThemeSetting completed ===');
  }

  private getThemeDisplayName(theme: string): string {
    switch (theme) {
      case 'light': return 'Light';
      case 'dark': return 'Dark';
      case 'auto': return 'Auto';
      default: return 'Light';
    }
  }

  private getThemeServiceValue(displayName: string): string {
    switch (displayName) {
      case 'Light': return 'light';
      case 'Dark': return 'dark';
      case 'Auto': return 'auto';
      default: return 'light';
    }
  }

  selectSection(sectionId: string): void {
    this.selectedSection.set(sectionId);
  }

  toggleSetting(sectionId: string, settingId: string): void {
    const section = this.settingSections().find(s => s.id === sectionId);
    if (section) {
      const setting = section.settings.find(s => s.id === settingId);
      if (setting && setting.type === 'toggle') {
        setting.value = !setting.value;
        this.autoSaveSetting(sectionId, settingId, setting.value);
      }
    }
  }

  updateSetting(sectionId: string, settingId: string, value: any): void {
    const section = this.settingSections().find(s => s.id === sectionId);
    if (section) {
      const setting = section.settings.find(s => s.id === settingId);
      if (setting) {
        setting.value = value;
        
        // Handle theme change immediately
        if (settingId === 'theme') {
          const themeValue = this.getThemeServiceValue(value);
          this.themeService.setTheme(themeValue as any);
        }
        
        this.autoSaveSetting(sectionId, settingId, value);
      }
    }
  }

  private autoSaveSetting(sectionId: string, settingId: string, value: any): void {
    // Auto-save individual settings after a short delay
    setTimeout(() => {
      const section = this.settingSections().find(s => s.id === sectionId);
      if (section) {
        const setting = section.settings.find(s => s.id === settingId);
        if (setting) {
          const settingsToSave: Record<string, any> = {};
          settingsToSave[settingId] = value;
          
          console.log(`Auto-saving ${settingId}:`, value);
          
          // Determine which API endpoint to use based on section
          let apiCall;
          if (sectionId === 'general' || sectionId === 'content' || sectionId === 'notifications' || sectionId === 'security' || sectionId === 'backup') {
            // These are user-specific settings
            apiCall = this.settingsService.updateUserSettings(settingsToSave);
          } else if (sectionId === 'ai') {
            // AI settings - try system first, then user preferences
            apiCall = this.settingsService.updateAISettings(settingsToSave).pipe(
              catchError(error => {
                console.log('System AI settings failed, trying user preferences:', error.message);
                return this.settingsService.updateUserAIPreferences(settingsToSave);
              })
            );
          } else {
            // Default to user settings
            apiCall = this.settingsService.updateUserSettings(settingsToSave);
          }
          
          apiCall.pipe(takeUntil(this.destroy$)).subscribe({
            next: () => {
              console.log(`${setting.name} auto-saved successfully`);
              this.toastService.showSuccess(`${setting.name} updated successfully!`);
            },
            error: (error) => {
              console.error(`Failed to auto-save ${setting.name}:`, error);
              this.toastService.showError(`Failed to update ${setting.name}`);
            }
          });
        }
      }
    }, 1000); // 1 second delay for auto-save
  }

  saveSettings(sectionId: string): void {
    console.log('saveSettings method called with sectionId:', sectionId);
    
    const section = this.settingSections().find(s => s.id === sectionId);
    if (section) {
      console.log('Found section:', section);
      
      const settingsToSave: Record<string, any> = {};
      section.settings.forEach(setting => {
        settingsToSave[setting.id] = setting.value;
      });

      console.log(`Saving ${sectionId} settings:`, settingsToSave);

      // Determine which API endpoint to use based on section
      let apiCall;
      if (sectionId === 'general' || sectionId === 'content' || sectionId === 'notifications' || sectionId === 'security' || sectionId === 'backup') {
        // These are user-specific settings
        console.log('Using updateUserSettings API');
        apiCall = this.settingsService.updateUserSettings(settingsToSave);
      } else if (sectionId === 'ai') {
        // AI settings - try system first, then user preferences
        console.log('Using AI settings API - trying system first');
        apiCall = this.settingsService.updateAISettings(settingsToSave).pipe(
          // If system AI settings fail, fall back to user preferences
          catchError(error => {
            console.log('System AI settings failed, trying user preferences:', error.message);
            return this.settingsService.updateUserAIPreferences(settingsToSave);
          })
        );
      } else {
        // Default to user settings
        console.log('Using default updateUserSettings API');
        apiCall = this.settingsService.updateUserSettings(settingsToSave);
      }

      // Show loading state
      this.isLoading.set(true);

      apiCall.pipe(takeUntil(this.destroy$)).subscribe({
        next: (response) => {
          console.log('Settings saved successfully:', response);
          this.toastService.showSuccess(`${section.title} settings saved successfully!`);
          this.isLoading.set(false);
          // Reload settings to reflect saved changes
          this.loadSettings();
        },
        error: (error) => {
          console.error('Failed to save settings:', error);
          this.toastService.showError(`Failed to save ${section.title} settings`);
          this.isLoading.set(false);
        }
      });
    } else {
      console.error('Section not found for ID:', sectionId);
    }
  }

  // Test method to verify button clicks are working
  testSaveButton(): void {
    console.log('Test Save Button clicked!');
    this.toastService.showSuccess('Test Save Button is working!');
  }

  testDataBinding(): void {
    console.log('=== Test Data Binding ===');
    console.log('Current settingSections signal:', this.settingSections());
    console.log('Selected section:', this.selectedSection());
    
    // Show current values for general section
    const generalSection = this.settingSections().find(s => s.id === 'general');
    if (generalSection) {
      console.log('General section settings:', generalSection.settings);
      generalSection.settings.forEach(setting => {
        console.log(`  ${setting.id}: ${setting.value} (${typeof setting.value})`);
      });
    }
    
    // Test with mock data to see if binding works
    console.log('Testing with mock data...');
    const mockSettings = {
      theme: 'Dark',
      language: 'Spanish',
      timezone: 'EST',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h'
    };
    console.log('Mock settings:', mockSettings);
    this.updateSettingsFromAPI(mockSettings as any);
    
    // Test the debug endpoint
    console.log('Testing debug endpoint...');
    this.testDebugEndpoint();
    
    // Test manual API call
    console.log('Testing manual API call...');
    this.loadSettings();
    
    this.toastService.showInfo('Data binding test completed. Check console for details.');
  }

  private testDebugEndpoint(): void {
    // Test the debug endpoint that doesn't require authentication
    fetch('http://localhost:3000/api/settings/test')
      .then(response => response.json())
      .then(data => {
        console.log('Debug endpoint response:', data);
        if (data.settings) {
          console.log('Testing data binding with debug endpoint data...');
          this.updateSettingsFromAPI(data.settings as any);
        }
      })
      .catch(error => {
        console.error('Debug endpoint error:', error);
      });
  }

  loadSettings(): void {
    console.log('=== loadSettings called ===');
    this.isLoading.set(true);
    
    this.settingsService.getUserSettings().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('=== getUserSettings API Response ===');
        console.log('Full response:', response);
        console.log('Response message:', response.message);
        console.log('Response settings:', response.settings);
        console.log('Settings type:', typeof response.settings);
        console.log('Settings keys:', Object.keys(response.settings || {}));
        
        if (response.settings) {
          console.log('Calling updateSettingsFromAPI...');
          this.updateSettingsFromAPI(response.settings as UserSettings);
        } else {
          console.log('No settings in response');
        }
        
        // Also load AI settings if user is admin/editor
        this.loadAISettings();
        
        this.isLoading.set(false);
        console.log('=== loadSettings completed ===');
      },
      error: (error) => {
        console.error('Failed to load settings:', error);
        this.toastService.showError('Failed to load settings');
        this.isLoading.set(false);
        console.log('=== loadSettings failed ===');
      }
    });
  }

  private loadAISettings(): void {
    // First try to load system AI settings (admin/editor only)
    this.settingsService.getAISettings().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('System AI Settings API Response received:', response);
        if (response.settings) {
          console.log('System AI settings data from API:', response.settings);
          this.updateAISettingsFromAPI(response.settings, 'system');
        }
      },
      error: (error) => {
        console.log('System AI settings not accessible (user may not be admin/editor):', error.message);
        
        // If system AI settings fail, try to load user AI preferences
        this.loadUserAIPreferences();
      }
    });
  }

  private loadUserAIPreferences(): void {
    // Try to load user-specific AI preferences
    this.settingsService.getUserAIPreferences().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('User AI Preferences API Response received:', response);
        if (response.settings) {
          console.log('User AI preferences data from API:', response.settings);
          this.updateAISettingsFromAPI(response.settings, 'user');
        }
      },
      error: (error) => {
        console.log('User AI preferences also not accessible:', error.message);
        // Use default values if both fail
      }
    });
  }

  private updateSettingsFromAPI(apiSettings: UserSettings): void {
    console.log('=== updateSettingsFromAPI called ===');
    console.log('API Response data:', apiSettings);
    console.log('Current local settings sections:', this.settingSections());
    
    // Create a new settings array with updated values
    const updatedSections = this.settingSections().map(section => {
      console.log(`Processing section: ${section.id}`);
      
      const updatedSection = {
        ...section,
        settings: section.settings.map(setting => {
          const apiValue = (apiSettings as Record<string, any>)[setting.id];
          console.log(`  Setting ${setting.id}: current=${setting.value}, api=${apiValue}, type=${typeof apiValue}`);
          
          if (apiValue !== undefined && apiValue !== null) {
            console.log(`  ✓ Updating ${setting.id} from ${setting.value} to ${apiValue}`);
            return { ...setting, value: apiValue };
          } else {
            console.log(`  ✗ No API value found for ${setting.id}`);
            return setting;
          }
        })
      };
      
      console.log(`Section ${section.id} updated:`, updatedSection);
      return updatedSection;
    });
    
    console.log('Final updated sections:', updatedSections);
    
    // Update the signal with the new data
    this.settingSections.set(updatedSections);
    
    console.log('Settings signal updated successfully');
    console.log('=== updateSettingsFromAPI completed ===');
  }

  private updateAISettingsFromAPI(aiSettings: any, source: 'system' | 'user'): void {
    console.log(`Updating AI settings from ${source} API data:`, aiSettings);
    
    // Find the AI section and update its settings
    const updatedSections = this.settingSections().map(section => {
      if (section.id === 'ai') {
        return {
          ...section,
          settings: section.settings.map(setting => {
            const apiValue = aiSettings[setting.id];
            console.log(`AI Setting ${setting.id}: current=${setting.value}, api=${apiValue}`);
            
            if (apiValue !== undefined && apiValue !== null) {
              return { ...setting, value: apiValue };
            }
            return setting;
          })
        };
      }
      return section;
    });
    
    this.settingSections.set(updatedSections);
    console.log(`AI settings updated successfully from ${source} source`);
  }

  refreshSystemStatus(): void {
    this.settingsService.getSystemStatus().pipe(takeUntil(this.destroy$)).subscribe({
      next: (status) => {
        this.systemStatus.set(status);
        this.toastService.showSuccess('System status refreshed!');
      },
      error: (error) => {
        this.toastService.showError('Failed to refresh system status:', error);
      }
    });
  }

  // Quick Actions
  changePassword(): void {
    this.toastService.showInfo('Password change functionality will be implemented soon.');
  }

  exportSettings(): void {
    this.settingsService.exportSettings('json').pipe(takeUntil(this.destroy$)).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-cms-settings-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toastService.showSuccess('Settings exported successfully!');
      },
      error: (error) => {
        this.toastService.showError('Failed to export settings:', error);
      }
    });
  }

  resetToDefault(): void {
    if (confirm('Are you sure you want to reset all settings to default? This action cannot be undone.')) {
      this.settingsService.resetUserSettings().pipe(takeUntil(this.destroy$)).subscribe({
        next: () => {
          this.toastService.showSuccess('Settings reset to default successfully!');
          this.loadSettings();
        },
        error: (error) => {
          this.toastService.showError('Failed to reset settings:', error);
        }
      });
    }
  }

  testEmailConfiguration(): void {
    const email = prompt('Enter email address to test configuration:');
    if (email) {
      this.settingsService.testEmailConfiguration({} as any).pipe(takeUntil(this.destroy$)).subscribe({
        next: (response) => {
          if (response.success) {
            this.toastService.showSuccess('Email configuration test successful!');
          } else {
            this.toastService.showWarning('Email configuration test failed');
          }
        },
        error: (error) => {
          this.toastService.showError('Email configuration test failed');
        }
      });
    }
  }

  createBackup(): void {
    this.settingsService.createManualBackup().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        this.toastService.showSuccess('Backup created successfully!');
      },
      error: (error) => {
        this.toastService.showError('Failed to create backup:', error);
      }
    });
  }

  refreshAllSettings(): void {
    this.loadSettings();
    this.refreshSystemStatus();
    this.toastService.showInfo('All settings refreshed!');
  }

  getLastSavedTime(): string {
    return new Date().toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  }
}
