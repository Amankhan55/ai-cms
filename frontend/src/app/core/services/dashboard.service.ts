import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DashboardStats {
  totalContent: number;
  totalViews: number;
  totalLikes: number;
  totalDrafts: number;
  publishedContent: number;
  pendingContent: number;
  recentActivity: Array<{
    id: string;
    type: 'content_created' | 'content_published' | 'content_updated' | 'user_registered' | 'ai_generated';
    title: string;
    description: string;
    timestamp: Date;
    user: {
      id: string;
      name: string;
      avatar?: string;
    };
  }>;
  topPerformingContent: Array<{
    id: string;
    title: string;
    views: number;
    likes: number;
    shares: number;
    comments: number;
    seoScore: number;
    readabilityScore: number;
  }>;
  contentGrowth: {
    thisMonth: number;
    lastMonth: number;
    percentage: number;
  };
  userGrowth: {
    thisMonth: number;
    lastMonth: number;
    percentage: number;
  };
  aiUsage: {
    totalGenerations: number;
    thisMonth: number;
    topTools: Array<{
      tool: string;
      usage: number;
      accuracy: number;
    }>;
  };
}

export interface QuickActions {
  createContent: boolean;
  publishContent: boolean;
  generateAI: boolean;
  manageUsers: boolean;
  viewAnalytics: boolean;
  uploadMedia: boolean;
}

export interface DashboardResponse {
  message: string;
  stats: DashboardStats;
  quickActions: QuickActions;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  /**
   * Get dashboard overview data
   */
  getDashboardOverview(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(`${this.apiUrl}/dashboard/overview`);
  }

  /**
   * Get dashboard statistics
   */
  getDashboardStats(timeRange: string = '30d'): Observable<{ message: string; stats: DashboardStats }> {
    return this.http.get<{ message: string; stats: DashboardStats }>(`${this.apiUrl}/dashboard/stats?timeRange=${timeRange}`);
  }

  /**
   * Get recent activity
   */
  getRecentActivity(limit: number = 10): Observable<{ message: string; activities: DashboardStats['recentActivity'] }> {
    return this.http.get<{ message: string; activities: DashboardStats['recentActivity'] }>(`${this.apiUrl}/dashboard/activity?limit=${limit}`);
  }

  /**
   * Get top performing content
   */
  getTopPerformingContent(limit: number = 5): Observable<{ message: string; content: DashboardStats['topPerformingContent'] }> {
    return this.http.get<{ message: string; content: DashboardStats['topPerformingContent'] }>(`${this.apiUrl}/dashboard/top-content?limit=${limit}`);
  }

  /**
   * Get content growth metrics
   */
  getContentGrowth(timeRange: string = '30d'): Observable<{ message: string; growth: DashboardStats['contentGrowth'] }> {
    return this.http.get<{ message: string; growth: DashboardStats['contentGrowth'] }>(`${this.apiUrl}/dashboard/content-growth?timeRange=${timeRange}`);
  }

  /**
   * Get user growth metrics
   */
  getUserGrowth(timeRange: string = '30d'): Observable<{ message: string; growth: DashboardStats['userGrowth'] }> {
    return this.http.get<{ message: string; growth: DashboardStats['userGrowth'] }>(`${this.apiUrl}/dashboard/user-growth?timeRange=${timeRange}`);
  }

  /**
   * Get AI usage statistics
   */
  getAIUsage(timeRange: string = '30d'): Observable<{ message: string; usage: DashboardStats['aiUsage'] }> {
    return this.http.get<{ message: string; usage: DashboardStats['aiUsage'] }>(`${this.apiUrl}/dashboard/ai-usage?timeRange=${timeRange}`);
  }

  /**
   * Get quick actions availability
   */
  getQuickActions(): Observable<{ message: string; actions: QuickActions }> {
    return this.http.get<{ message: string; actions: QuickActions }>(`${this.apiUrl}/dashboard/quick-actions`);
  }

  /**
   * Get system health status
   */
  getSystemHealth(): Observable<{ message: string; health: any }> {
    return this.http.get<{ message: string; health: any }>(`${this.apiUrl}/dashboard/health`);
  }

  /**
   * Get notifications
   */
  getNotifications(limit: number = 10): Observable<{ message: string; notifications: any[] }> {
    return this.http.get<{ message: string; notifications: any[] }>(`${this.apiUrl}/dashboard/notifications?limit=${limit}`);
  }

  /**
   * Mark notification as read
   */
  markNotificationAsRead(notificationId: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/dashboard/notifications/${notificationId}/read`, {});
  }

  /**
   * Get dashboard widgets configuration
   */
  getDashboardWidgets(): Observable<{ message: string; widgets: any[] }> {
    return this.http.get<{ message: string; widgets: any[] }>(`${this.apiUrl}/dashboard/widgets`);
  }

  /**
   * Update dashboard widget configuration
   */
  updateDashboardWidget(widgetId: string, config: any): Observable<{ message: string; widget: any }> {
    return this.http.put<{ message: string; widget: any }>(`${this.apiUrl}/dashboard/widgets/${widgetId}`, config);
  }
}
