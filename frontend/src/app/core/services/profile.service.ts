import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UserProfile {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'editor' | 'user';
  status: 'active' | 'inactive' | 'pending';
  profile: {
    avatar?: string;
    bio?: string;
    phone?: string;
    location?: string;
    website?: string;
    company?: string;
    jobTitle?: string;
    socialLinks?: {
      twitter?: string;
      linkedin?: string;
      github?: string;
      facebook?: string;
      instagram?: string;
    };
    skills?: string[];
    interests?: string[];
    education?: Array<{
      degree: string;
      institution: string;
      year: number;
      description?: string;
    }>;
    experience?: Array<{
      title: string;
      company: string;
      startDate: Date;
      endDate?: Date;
      description?: string;
      achievements?: string[];
    }>;
  };
  preferences: {
    theme: 'light' | 'dark' | 'auto';
    language: string;
    timezone: string;
    dateFormat: string;
    timeFormat: '12h' | '24h';
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
      contentUpdates: boolean;
      systemUpdates: boolean;
      marketing: boolean;
    };
    privacy: {
      profileVisibility: 'public' | 'private' | 'friends';
      showEmail: boolean;
      showPhone: boolean;
      showLocation: boolean;
      allowMessages: boolean;
    };
  };
  statistics: {
    totalContent: number;
    totalViews: number;
    totalLikes: number;
    totalShares: number;
    memberSince: Date;
    lastActive: Date;
    loginCount: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ProfileUpdateRequest {
  firstName?: string;
  lastName?: string;
  profile?: {
    avatar?: string;
    bio?: string;
    phone?: string;
    location?: string;
    website?: string;
    company?: string;
    jobTitle?: string;
    socialLinks?: {
      twitter?: string;
      linkedin?: string;
      github?: string;
      facebook?: string;
      instagram?: string;
    };
    skills?: string[];
    interests?: string[];
    education?: Array<{
      degree: string;
      institution: string;
      year: number;
      description?: string;
    }>;
    experience?: Array<{
      title: string;
      company: string;
      startDate: Date;
      endDate?: Date;
      description?: string;
      achievements?: string[];
    }>;
  };
  preferences?: {
    theme?: 'light' | 'dark' | 'auto';
    language?: string;
    timezone?: string;
    dateFormat?: string;
    timeFormat?: '12h' | '24h';
    notifications?: {
      email?: boolean;
      push?: boolean;
      sms?: boolean;
      contentUpdates?: boolean;
      systemUpdates?: boolean;
      marketing?: boolean;
    };
    privacy?: {
      profileVisibility?: 'public' | 'private' | 'friends';
      showEmail?: boolean;
      showPhone?: boolean;
      showLocation?: boolean;
      allowMessages?: boolean;
    };
  };
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ProfileResponse {
  message: string;
  profile: UserProfile;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  /**
   * Get current user profile
   */
  getCurrentUserProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.apiUrl}/profile/me`);
  }

  /**
   * Update user profile
   */
  updateProfile(profileData: ProfileUpdateRequest): Observable<ProfileResponse> {
    return this.http.put<ProfileResponse>(`${this.apiUrl}/profile/me`, profileData);
  }

  /**
   * Change password
   */
  changePassword(passwordData: PasswordChangeRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/profile/change-password`, passwordData);
  }

  /**
   * Upload profile avatar
   */
  uploadAvatar(file: File): Observable<{ message: string; avatarUrl: string }> {
    const formData = new FormData();
    formData.append('avatar', file);
    
    return this.http.post<{ message: string; avatarUrl: string }>(`${this.apiUrl}/profile/avatar`, formData);
  }

  /**
   * Delete profile avatar
   */
  deleteAvatar(): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/profile/avatar`);
  }

  /**
   * Get profile statistics
   */
  getProfileStats(): Observable<{ message: string; stats: UserProfile['statistics'] }> {
    return this.http.get<{ message: string; stats: UserProfile['statistics'] }>(`${this.apiUrl}/profile/stats`);
  }

  /**
   * Export profile data
   */
  exportProfileData(format: 'json' | 'pdf' = 'json'): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/profile/export?format=${format}`, {
      responseType: 'blob'
    });
  }

  /**
   * Delete user account
   */
  deleteAccount(confirmPassword: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/profile/delete-account`, {
      confirmPassword
    });
  }
}
