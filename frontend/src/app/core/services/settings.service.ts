import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface SystemSettings {
  general: {
    siteName: string;
    siteDescription: string;
    siteUrl: string;
    adminEmail: string;
    timezone: string;
    dateFormat: string;
    timeFormat: '12h' | '24h';
    language: string;
    maintenanceMode: boolean;
    maintenanceMessage?: string;
  };
  content: {
    defaultStatus: 'draft' | 'published' | 'scheduled';
    allowComments: boolean;
    moderateComments: boolean;
    autoSaveInterval: number;
    maxFileSize: number;
    allowedFileTypes: string[];
    seoEnabled: boolean;
    socialSharing: boolean;
  };
  user: {
    allowRegistration: boolean;
    emailVerification: boolean;
    defaultRole: 'user' | 'editor' | 'admin';
    maxLoginAttempts: number;
    sessionTimeout: number;
    passwordPolicy: {
      minLength: number;
      requireUppercase: boolean;
      requireLowercase: boolean;
      requireNumbers: boolean;
      requireSpecialChars: boolean;
    };
  };
  email: {
    provider: 'smtp' | 'sendgrid' | 'mailgun' | 'ses';
    smtp: {
      host: string;
      port: number;
      secure: boolean;
      username: string;
      password: string;
    };
    sendgrid: {
      apiKey: string;
    };
    mailgun: {
      apiKey: string;
      domain: string;
    };
    ses: {
      accessKeyId: string;
      secretAccessKey: string;
      region: string;
    };
    fromEmail: string;
    fromName: string;
    replyToEmail: string;
  };
  ai: {
    openaiApiKey: string;
    openaiModel: string;
    maxTokens: number;
    temperature: number;
    aiEnabled: boolean;
    rateLimit: number;
    costTracking: boolean;
  };
  analytics: {
    googleAnalyticsId: string;
    googleTagManagerId: string;
    facebookPixelId: string;
    trackingEnabled: boolean;
    anonymizeIp: boolean;
    respectDnt: boolean;
  };
  security: {
    enableCors: boolean;
    corsOrigins: string[];
    enableRateLimit: boolean;
    rateLimitWindow: number;
    rateLimitMax: number;
    enableHsts: boolean;
    enableCsp: boolean;
    cspDirectives: string;
    enableXssProtection: boolean;
    enableContentTypeSniffing: boolean;
  };
  backup: {
    autoBackup: boolean;
    backupFrequency: 'daily' | 'weekly' | 'monthly';
    backupRetention: number;
    backupLocation: 'local' | 's3' | 'gcs';
    s3: {
      bucket: string;
      region: string;
      accessKeyId: string;
      secretAccessKey: string;
    };
    gcs: {
      bucket: string;
      projectId: string;
      serviceAccountKey: string;
    };
  };
}

export interface UserSettings {
  // General settings
  theme: string;
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  
  // Content settings
  autoSave: boolean;
  autoSaveInterval: string;
  defaultStatus: string;
  allowComments: boolean;
  moderateComments: boolean;
  seoEnabled: boolean;
  
  // AI settings
  ai_enabled: boolean;
  ai_model: string;
  ai_accuracy: string;
  ai_rateLimit: string;
  ai_costTracking: boolean;
  
  // Notification settings
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  content_updates: boolean;
  system_updates: boolean;
  marketing: boolean;
  notification_frequency: string;
  
  // Security settings
  two_factor: boolean;
  session_timeout: string;
  login_notifications: boolean;
  password_policy: boolean;
  max_login_attempts: string;
  
  // Backup settings
  auto_backup: boolean;
  backup_frequency: string;
  backup_retention: string;
  include_files: boolean;
  include_database: boolean;
  compression: boolean;
}

export interface SettingsResponse {
  message: string;
  settings: SystemSettings | UserSettings;
}

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  /**
   * Get system settings
   */
  getSystemSettings(): Observable<SettingsResponse> {
    return this.http.get<SettingsResponse>(`${this.apiUrl}/settings/system`);
  }

  /**
   * Update system settings
   */
  updateSystemSettings(settings: Partial<SystemSettings>): Observable<SettingsResponse> {
    return this.http.put<SettingsResponse>(`${this.apiUrl}/settings/system`, settings);
  }

  /**
   * Get user settings
   */
  getUserSettings(): Observable<SettingsResponse> {
    return this.http.get<SettingsResponse>(`${this.apiUrl}/settings/user`);
  }

  /**
   * Update user settings
   */
  updateUserSettings(settings: Partial<UserSettings>): Observable<SettingsResponse> {
    return this.http.put<SettingsResponse>(`${this.apiUrl}/settings/user`, settings);
  }

  /**
   * Reset user settings to default
   */
  resetUserSettings(): Observable<SettingsResponse> {
    return this.http.post<SettingsResponse>(`${this.apiUrl}/settings/user/reset`, {});
  }

  /**
   * Get specific setting category
   */
  getSettingCategory(category: keyof SystemSettings | keyof UserSettings): Observable<SettingsResponse> {
    return this.http.get<SettingsResponse>(`${this.apiUrl}/settings/${category}`);
  }

  /**
   * Update specific setting category
   */
  updateSettingCategory(category: keyof SystemSettings | keyof UserSettings, settings: any): Observable<SettingsResponse> {
    return this.http.put<SettingsResponse>(`${this.apiUrl}/settings/${category}`, settings);
  }

  /**
   * Test email configuration
   */
  testEmailConfiguration(emailConfig: SystemSettings['email']): Observable<{ message: string; success: boolean }> {
    return this.http.post<{ message: string; success: boolean }>(`${this.apiUrl}/settings/test-email`, emailConfig);
  }

  /**
   * Test AI configuration
   */
  testAIConfiguration(aiConfig: SystemSettings['ai']): Observable<{ message: string; success: boolean }> {
    return this.http.post<{ message: string; success: boolean }>(`${this.apiUrl}/settings/test-ai`, aiConfig);
  }

  /**
   * Export settings
   */
  exportSettings(format: 'json' | 'yaml' = 'json'): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/settings/export?format=${format}`, {
      responseType: 'blob'
    });
  }

  /**
   * Import settings
   */
  importSettings(file: File): Observable<SettingsResponse> {
    const formData = new FormData();
    formData.append('settings', file);
    
    return this.http.post<SettingsResponse>(`${this.apiUrl}/settings/import`, formData);
  }

  /**
   * Get settings schema
   */
  getSettingsSchema(): Observable<{ message: string; schema: any }> {
    return this.http.get<{ message: string; schema: any }>(`${this.apiUrl}/settings/schema`);
  }

  /**
   * Validate settings
   */
  validateSettings(settings: Partial<SystemSettings | UserSettings>): Observable<{ message: string; valid: boolean; errors: string[] }> {
    return this.http.post<{ message: string; valid: boolean; errors: string[] }>(`${this.apiUrl}/settings/validate`, settings);
  }

  /**
   * Get settings history
   */
  getSettingsHistory(params: {
    page?: number;
    limit?: number;
    category?: string;
    startDate?: string;
    endDate?: string;
  } = {}): Observable<{ message: string; history: any[]; pagination: any }> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    });
    
    return this.http.get<{ message: string; history: any[]; pagination: any }>(
      `${this.apiUrl}/settings/history?${queryParams.toString()}`
    );
  }

  /**
   * Restore settings from history
   */
  restoreSettings(historyId: string): Observable<SettingsResponse> {
    return this.http.post<SettingsResponse>(`${this.apiUrl}/settings/restore/${historyId}`, {});
  }

  /**
   * Create manual backup
   */
  createManualBackup(): Observable<{ message: string; backupId: string; timestamp: string }> {
    return this.http.post<{ message: string; backupId: string; timestamp: string }>(`${this.apiUrl}/settings/backup/now`, {});
  }

  /**
   * Get backup settings
   */
  getBackupSettings(): Observable<{ message: string; settings: any }> {
    return this.http.get<{ message: string; settings: any }>(`${this.apiUrl}/settings/backup`);
  }

  /**
   * Get system status
   */
  getSystemStatus(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/settings/system/status`);
  }

  /**
   * Update AI settings
   */
  updateAISettings(settings: Partial<SystemSettings['ai']>): Observable<SettingsResponse> {
    return this.http.put<SettingsResponse>(`${this.apiUrl}/settings/ai`, settings);
  }

  /**
   * Get AI settings
   */
  getAISettings(): Observable<SettingsResponse> {
    return this.http.get<SettingsResponse>(`${this.apiUrl}/settings/ai`);
  }

  /**
   * Get user AI preferences
   */
  getUserAIPreferences(): Observable<SettingsResponse> {
    return this.http.get<SettingsResponse>(`${this.apiUrl}/settings/user/ai`);
  }

  /**
   * Update user AI preferences
   */
  updateUserAIPreferences(settings: Partial<SystemSettings['ai']>): Observable<SettingsResponse> {
    return this.http.put<SettingsResponse>(`${this.apiUrl}/settings/user/ai`, settings);
  }
}
