import { Component, inject, type OnInit, type OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ProfileService, type UserProfile, type ProfileUpdateRequest, type PasswordChangeRequest } from '../../core/services/profile.service';
import { ToastService } from '../../core/services/toast.service';
import { ThemeService } from '../../core/services/theme.service';
import { ConfirmationModalComponent, type ConfirmationModalConfig } from '../../shared/components/confirmation-modal/confirmation-modal.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmationModalComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-900 dark:via-gray-800/30 dark:to-gray-700/30 transition-colors duration-300">
      <!-- Header -->
      <div class="p-8">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h1 class="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-3 transition-colors duration-300">
              Profile Settings
            </h1>
            <p class="text-lg text-gray-600 dark:text-gray-300 transition-colors duration-300">Manage your account, preferences, and personal information</p>
          </div>
          
          <!-- Theme Toggle -->
          <button
            (click)="toggleTheme()"
            class="p-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20 dark:border-gray-700/20 hover:shadow-xl transition-all duration-300"
            [title]="themeService.getThemeLabel()"
          >
            <span class="text-2xl">{{ themeService.getThemeIcon() }}</span>
          </button>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-4 gap-8">
          <!-- Main Content -->
          <div class="xl:col-span-3 space-y-6">
            <!-- Personal Information -->
            <div class="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-2xl">
              <div class="flex items-center mb-6">
                <div class="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl mr-4">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                  </svg>
                </div>
                <div>
                  <h3 class="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-300">Personal Information</h3>
                  <p class="text-gray-600 dark:text-gray-300 transition-colors duration-300">Update your basic profile details</p>
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">First Name</label>
                  <input
                    type="text"
                    [value]="profileForm().firstName"
                    (input)="updateProfileField('firstName', ($any($event.target).value))"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Last Name</label>
                  <input
                    type="text"
                    [value]="profileForm().lastName"
                    (input)="updateProfileField('lastName', ($any($event.target).value))"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
                
                <div class="md:col-span-2">
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Email</label>
                  <input
                    type="email"
                    [(ngModel)]="profileForm().email"
                    disabled
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 cursor-not-allowed"
                  />
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Email cannot be changed. Contact support if needed.</p>
                </div>
                
                <div class="md:col-span-2">
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Bio</label>
                  <textarea
                    [value]="profileForm().bio"
                    (input)="updateProfileField('bio', ($any($event.target).value))"
                    rows="3"
                    placeholder="Tell us about yourself..."
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm resize-none"
                  ></textarea>
                </div>

                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Phone</label>
                  <input
                    type="tel"
                    [value]="profileForm().phone"
                    (input)="updateProfileField('phone', ($any($event.target).value))"
                    placeholder="+1 (555) 123-4567"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>

                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Location</label>
                  <input
                    type="text"
                    [value]="profileForm().location"
                    (input)="updateProfileField('location', ($any($event.target).value))"
                    placeholder="City, Country"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>

                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Company</label>
                  <input
                    type="text"
                    [value]="profileForm().company"
                    (input)="updateProfileField('company', ($any($event.target).value))"
                    placeholder="Your Company"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>

                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Job Title</label>
                  <input
                    type="text"
                    [value]="profileForm().jobTitle"
                    (input)="updateProfileField('jobTitle', ($any($event.target).value))"
                    placeholder="Your Position"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>

                <div class="md:col-span-2">
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Website</label>
                  <input
                    type="url"
                    [value]="profileForm().website"
                    (input)="updateProfileField('website', ($any($event.target).value))"
                    placeholder="https://yourwebsite.com"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
              </div>
            </div>

            <!-- Social Links -->
            <div class="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-2xl">
              <div class="flex items-center mb-6">
                <div class="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl mr-4">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                </div>
                <div>
                  <h3 class="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-300">Social Links</h3>
                  <p class="text-gray-600 dark:text-gray-300 transition-colors duration-300">Connect your social media profiles</p>
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Twitter</label>
                  <input
                    type="url"
                    [value]="profileForm().socialLinks.twitter"
                    (input)="updateSocialLink('twitter', ($any($event.target).value))"
                    placeholder="https://twitter.com/username"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">LinkedIn</label>
                  <input
                    type="url"
                    [value]="profileForm().socialLinks.linkedin"
                    (input)="updateSocialLink('linkedin', ($any($event.target).value))"
                    placeholder="https://linkedin.com/in/username"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">GitHub</label>
                  <input
                    type="url"
                    [value]="profileForm().socialLinks.github"
                    (input)="updateSocialLink('github', ($any($event.target).value))"
                    placeholder="https://github.com/username"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Facebook</label>
                  <input
                    type="url"
                    [value]="profileForm().socialLinks.facebook"
                    (input)="updateSocialLink('facebook', ($any($event.target).value))"
                    placeholder="https://facebook.com/username"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
              </div>
            </div>

            <!-- Skills & Interests -->
            <div class="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-2xl">
              <div class="flex items-center mb-6">
                <div class="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl mr-4">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                  </svg>
                </div>
                <div>
                  <h3 class="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-300">Skills & Interests</h3>
                  <p class="text-gray-600 dark:text-gray-300 transition-colors duration-300">Showcase your expertise and passions</p>
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Skills (comma-separated)</label>
                  <input
                    type="text"
                    [(ngModel)]="profileForm().skillsInput"
                    (blur)="updateSkills()"
                    placeholder="Content Creation, AI Tools, Digital Marketing"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Interests (comma-separated)</label>
                  <input
                    type="text"
                    [(ngModel)]="profileForm().interestsInput"
                    (blur)="updateInterests()"
                    placeholder="Technology, Content Marketing, AI"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
              </div>
            </div>

            <!-- Change Password -->
            <div class="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-2xl">
              <div class="flex items-center mb-6">
                <div class="p-3 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl mr-4">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                  </svg>
                </div>
                <div>
                  <h3 class="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-300">Change Password</h3>
                  <p class="text-gray-600 dark:text-gray-300 transition-colors duration-300">Update your account security</p>
                </div>
              </div>
              
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Current Password</label>
                  <input
                    type="password"
                    [value]="passwordForm().currentPassword"
                    (input)="updatePasswordField('currentPassword', ($any($event.target).value))"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">New Password</label>
                  <input
                    type="password"
                    [value]="passwordForm().newPassword"
                    (input)="updatePasswordField('newPassword', ($any($event.target).value))"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>
                
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">Confirm New Password</label>
                  <input
                    type="password"
                    [value]="passwordForm().confirmPassword"
                    (input)="updatePasswordField('confirmPassword', ($any($event.target).value))"
                    class="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/70 dark:bg-gray-600/70 backdrop-blur-sm"
                  />
                </div>

                <div class="pt-4">
                  <button
                    (click)="changePassword()"
                    [disabled]="!isPasswordFormValid() || isChangingPassword()"
                    class="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold rounded-xl transition-all duration-200 disabled:cursor-not-allowed"
                  >
                    <span *ngIf="isChangingPassword()" class="inline-flex items-center">
                      <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Changing Password...
                    </span>
                    <span *ngIf="!isChangingPassword()">Change Password</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Profile Picture -->
            <div class="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/30 p-6 text-center transition-all duration-300 hover:shadow-2xl">
              <div class="relative mx-auto mb-4">
                <div 
                  class="w-32 h-32 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-4xl shadow-lg"
                  *ngIf="!profileForm().avatar"
                >
                  {{ getInitials() }}
                </div>
                <img 
                  *ngIf="profileForm().avatar"
                  [src]="profileForm().avatar"
                  [alt]="profileForm().firstName + ' ' + profileForm().lastName"
                  class="w-32 h-32 rounded-full object-cover shadow-lg"
                />
                <button
                  (click)="changeProfilePicture()"
                  class="absolute -bottom-2 -right-2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-all duration-200"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  </svg>
                </button>
              </div>
              
              <h3 class="text-lg font-bold text-gray-900 dark:text-white transition-colors duration-300 mb-2">
                {{ profileForm().firstName }} {{ profileForm().lastName }}
              </h3>
              <p class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300 mb-4">
                {{ profileForm().jobTitle || 'Professional' }}
                <span *ngIf="profileForm().company"> at {{ profileForm().company }}</span>
              </p>
              
              <div class="space-y-2">
                <button
                  (click)="changeProfilePicture()"
                  class="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
                >
                  Change Picture
                </button>
                <button
                  (click)="deleteProfilePicture()"
                  *ngIf="profileForm().avatar"
                  class="w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors duration-200"
                >
                  Remove Picture
                </button>
              </div>
            </div>

            <!-- Account Status -->
            <div class="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-2xl">
              <h3 class="text-lg font-bold text-gray-900 dark:text-white transition-colors duration-300 mb-4">Account Status</h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Role</span>
                  <span class="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs font-semibold rounded-full transition-colors duration-300">
                    {{ profileForm().role | titlecase }}
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Status</span>
                  <span class="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-xs font-semibold rounded-full transition-colors duration-300">
                    Active
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Member Since</span>
                  <span class="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">
                    {{ profileForm().memberSince | date:'MMM yyyy' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Profile Statistics -->
            <div class="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-2xl">
              <h3 class="text-lg font-bold text-gray-900 dark:text-white transition-colors duration-300 mb-4">Profile Statistics</h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Content Created</span>
                  <span class="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">
                    {{ profileStats().totalContent }}
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Total Views</span>
                  <span class="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">
                    {{ profileStats().totalViews }}
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Total Likes</span>
                  <span class="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">
                    {{ profileStats().totalLikes }}
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Login Count</span>
                  <span class="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">
                    {{ profileStats().loginCount }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 rounded-2xl shadow-2xl p-6 text-white transition-all duration-300 hover:scale-[1.02]">
              <h3 class="text-lg font-bold mb-4">Quick Actions</h3>
              <div class="space-y-3">
                <button
                  (click)="saveProfile()"
                  [disabled]="isSaving()"
                  class="w-full px-4 py-3 bg-white/15 backdrop-blur-sm rounded-xl hover:bg-white/25 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span *ngIf="isSaving()" class="inline-flex items-center">
                    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </span>
                  <span *ngIf="!isSaving()">Save Profile</span>
                </button>
                
                <button
                  (click)="exportProfileData()"
                  class="w-full px-4 py-3 bg-white/15 backdrop-blur-sm rounded-xl hover:bg-white/25 transition-all duration-200"
                >
                  Export Data
                </button>
                
                <button
                  (click)="deleteAccount()"
                  class="w-full px-4 py-3 bg-red-500/20 backdrop-blur-sm rounded-xl hover:bg-red-500/30 transition-all duration-200 text-red-100"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <app-confirmation-modal
      [isOpen]="showConfirmationModal()"
      [config]="confirmationModalConfig()"
      (confirm)="onModalConfirm($event)"
      (cancel)="onModalCancel()"
    ></app-confirmation-modal>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class ProfileComponent implements OnInit, OnDestroy {
  private profileService = inject(ProfileService);
  private toastService = inject(ToastService);
  public themeService = inject(ThemeService);
  private destroy$ = new Subject<void>();

  // Profile data
  profile = signal<UserProfile | null>(null);
  profileForm = signal({
    firstName: '',
    lastName: '',
    email: '',
    bio: '',
    phone: '',
    location: '',
    company: '',
    jobTitle: '',
    website: '',
    avatar: '',
    role: '',
    memberSince: new Date(),
    socialLinks: {
      twitter: '',
      linkedin: '',
      github: '',
      facebook: '',
      instagram: ''
    },
    skills: [] as string[],
    interests: [] as string[],
    skillsInput: '',
    interestsInput: ''
  });

  passwordForm = signal({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  profileStats = signal({
    totalContent: 0,
    totalViews: 0,
    totalLikes: 0,
    totalShares: 0,
    memberSince: new Date(),
    lastActive: new Date(),
    loginCount: 0
  });

  // Loading states
  isLoading = signal(false);
  isSaving = signal(false);
  isChangingPassword = signal(false);

  // Confirmation modal
  showConfirmationModal = signal(false);
  confirmationModalConfig = signal<ConfirmationModalConfig>({
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?'
  });
  pendingAction = signal<'deleteAvatar' | 'deleteAccount' | null>(null);

  ngOnInit(): void {
    this.loadProfile();
    this.loadProfileStats();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProfile(): void {
    this.isLoading.set(true);
    
    this.profileService.getCurrentUserProfile().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('Profile loaded:', response);
        this.profile.set(response.profile);
        this.updateProfileForm(response.profile);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load profile:', error);
        this.toastService.showError('Failed to load profile');
        this.isLoading.set(false);
      }
    });
  }

  loadProfileStats(): void {
    this.profileService.getProfileStats().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('Profile stats loaded:', response);
        this.profileStats.set(response.stats);
      },
      error: (error) => {
        console.error('Failed to load profile stats:', error);
      }
    });
  }

  private updateProfileForm(profile: UserProfile): void {
    this.profileForm.update(form => ({
      ...form,
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      email: profile.email || '',
      bio: profile.profile?.bio || '',
      phone: profile.profile?.phone || '',
      location: profile.profile?.location || '',
      company: profile.profile?.company || '',
      jobTitle: profile.profile?.jobTitle || '',
      website: profile.profile?.website || '',
      avatar: profile.profile?.avatar || '',
      role: profile.role || '',
      memberSince: profile.statistics?.memberSince || new Date(),
      socialLinks: {
        twitter: profile.profile?.socialLinks?.twitter || '',
        linkedin: profile.profile?.socialLinks?.linkedin || '',
        github: profile.profile?.socialLinks?.github || '',
        facebook: profile.profile?.socialLinks?.facebook || '',
        instagram: profile.profile?.socialLinks?.instagram || ''
      },
      skills: profile.profile?.skills || [],
      interests: profile.profile?.interests || [],
      skillsInput: (profile.profile?.skills || []).join(', '),
      interestsInput: (profile.profile?.interests || []).join(', ')
    }));
  }

  updateSkills(): void {
    const skillsInput = this.profileForm().skillsInput;
    const skills = skillsInput.split(',').map(s => s.trim()).filter(s => s.length > 0);
    this.profileForm.update(form => ({ ...form, skills }));
  }

  updateInterests(): void {
    const interestsInput = this.profileForm().interestsInput;
    const interests = interestsInput.split(',').map(s => s.trim()).filter(s => s.length > 0);
    this.profileForm.update(form => ({ ...form, interests }));
  }

  // Helper methods for updating form fields
  updateProfileField(field: string, value: any): void {
    this.profileForm.update(form => ({ ...form, [field]: value }));
  }

  updatePasswordField(field: string, value: string): void {
    this.passwordForm.update(form => ({ ...form, [field]: value }));
  }

  updateSocialLink(platform: string, value: string): void {
    this.profileForm.update(form => ({
      ...form,
      socialLinks: { ...form.socialLinks, [platform]: value }
    }));
  }

  saveProfile(): void {
    this.isSaving.set(true);
    
    const profileData: ProfileUpdateRequest = {
      firstName: this.profileForm().firstName,
      lastName: this.profileForm().lastName,
      profile: {
        bio: this.profileForm().bio,
        phone: this.profileForm().phone,
        location: this.profileForm().location,
        company: this.profileForm().company,
        jobTitle: this.profileForm().jobTitle,
        website: this.profileForm().website,
        socialLinks: this.profileForm().socialLinks,
        skills: this.profileForm().skills,
        interests: this.profileForm().interests
      }
    };

    this.profileService.updateProfile(profileData).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('Profile updated:', response);
        this.toastService.showSuccess('Profile updated successfully!');
        this.profile.set(response.profile);
        this.isSaving.set(false);
      },
      error: (error) => {
        console.error('Failed to update profile:', error);
        this.toastService.showError('Failed to update profile');
        this.isSaving.set(false);
      }
    });
  }

  changePassword(): void {
    if (!this.isPasswordFormValid()) {
      this.toastService.showError('Please fill in all password fields correctly');
      return;
    }

    this.isChangingPassword.set(true);
    
    const passwordData: PasswordChangeRequest = {
      currentPassword: this.passwordForm().currentPassword,
      newPassword: this.passwordForm().newPassword,
      confirmPassword: this.passwordForm().confirmPassword
    };

    this.profileService.changePassword(passwordData).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('Password changed:', response);
        this.toastService.showSuccess('Password changed successfully!');
        this.passwordForm.set({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        this.isChangingPassword.set(false);
      },
      error: (error) => {
        console.error('Failed to change password:', error);
        this.toastService.showError('Failed to change password');
        this.isChangingPassword.set(false);
      }
    });
  }

  changeProfilePicture(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        this.uploadAvatar(file);
      }
    };
    input.click();
  }

  deleteProfilePicture(): void {
    this.pendingAction.set('deleteAvatar');
    this.confirmationModalConfig.set({
      title: 'Remove Profile Picture',
      message: 'Are you sure you want to remove your profile picture? This action cannot be undone.',
      confirmText: 'Remove Picture',
      cancelText: 'Keep Picture',
      confirmButtonClass: 'px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200',
      cancelButtonClass: 'px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200'
    });
    this.showConfirmationModal.set(true);
  }

  private uploadAvatar(file: File): void {
    this.profileService.uploadAvatar(file).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('Avatar uploaded:', response);
        this.toastService.showSuccess('Profile picture updated successfully!');
        this.profileForm.update(form => ({ ...form, avatar: response.avatarUrl }));
      },
      error: (error) => {
        console.error('Failed to upload avatar:', error);
        this.toastService.showError('Failed to update profile picture');
      }
    });
  }

  exportProfileData(): void {
    this.profileService.exportProfileData('json').pipe(takeUntil(this.destroy$)).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `profile-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toastService.showSuccess('Profile data exported successfully!');
      },
      error: (error) => {
        console.error('Failed to export profile data:', error);
        this.toastService.showError('Failed to export profile data');
      }
    });
  }

  deleteAccount(): void {
    this.pendingAction.set('deleteAccount');
    this.confirmationModalConfig.set({
      title: 'Delete Account',
      message: 'This action will permanently delete your account and all associated data. This cannot be undone.',
      confirmText: 'Delete Account',
      cancelText: 'Cancel',
      confirmButtonClass: 'px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200',
      cancelButtonClass: 'px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200',
      showInput: true,
      inputLabel: 'Enter your password to confirm',
      inputPlaceholder: 'Your password',
      inputType: 'password',
      required: true
    });
    this.showConfirmationModal.set(true);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  getInitials(): string {
    const firstName = this.profileForm().firstName;
    const lastName = this.profileForm().lastName;
    return `${firstName.charAt(0) || ''}${lastName.charAt(0) || ''}`.toUpperCase();
  }

  isPasswordFormValid(): boolean {
    const form = this.passwordForm();
    return form.currentPassword.length > 0 && 
           form.newPassword.length >= 8 && 
           form.newPassword === form.confirmPassword;
  }

  onModalConfirm(value: string | null): void {
    const action = this.pendingAction();
    
    switch (action) {
      case 'deleteAvatar':
        this.executeDeleteAvatar();
        break;
      case 'deleteAccount':
        if (value) {
          this.executeDeleteAccount(value);
        }
        break;
    }
    
    this.showConfirmationModal.set(false);
    this.pendingAction.set(null);
  }

  onModalCancel(): void {
    this.showConfirmationModal.set(false);
    this.pendingAction.set(null);
  }

  private executeDeleteAvatar(): void {
    this.profileService.deleteAvatar().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('Avatar deleted:', response);
        this.toastService.showSuccess('Profile picture removed successfully!');
        this.profileForm.update(form => ({ ...form, avatar: '' }));
      },
      error: (error) => {
        console.error('Failed to delete avatar:', error);
        this.toastService.showError('Failed to remove profile picture');
      }
    });
  }

  private executeDeleteAccount(confirmPassword: string): void {
    this.profileService.deleteAccount(confirmPassword).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        console.log('Account deleted:', response);
        this.toastService.showSuccess('Account deleted successfully!');
        // Redirect to logout or home page
        // You can add navigation logic here
      },
      error: (error) => {
        console.error('Failed to delete account:', error);
        this.toastService.showError('Failed to delete account');
      }
    });
  }
}
