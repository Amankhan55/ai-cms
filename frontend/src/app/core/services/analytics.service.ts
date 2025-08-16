import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AnalyticsData {
  totalViews: number;
  totalLikes: number;
  totalShares: number;
  totalComments: number;
  avgTimeOnPage: number;
  bounceRate: number;
  topContent: Array<{
    id: string;
    title: string;
    views: number;
    likes: number;
    shares: number;
    comments: number;
  }>;
  trafficSources: Array<{
    source: string;
    visits: number;
    percentage: number;
  }>;
  userEngagement: Array<{
    date: string;
    views: number;
    likes: number;
    shares: number;
  }>;
  contentPerformance: Array<{
    id: string;
    title: string;
    seoScore: number;
    readabilityScore: number;
    views: number;
    avgTimeOnPage: number;
  }>;
}

export interface ContentAnalytics {
  contentId: string;
  views: number;
  likes: number;
  shares: number;
  comments: number;
  avgTimeOnPage: number;
  bounceRate: number;
  seoScore: number;
  readabilityScore: number;
  topKeywords: Array<{
    keyword: string;
    count: number;
    density: number;
  }>;
  trafficSources: Array<{
    source: string;
    visits: number;
    percentage: number;
  }>;
  userBehavior: Array<{
    date: string;
    views: number;
    timeOnPage: number;
    bounceRate: number;
  }>;
}

export interface AnalyticsResponse {
  message: string;
  data: AnalyticsData | ContentAnalytics;
}

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  /**
   * Get overall analytics dashboard data
   */
  getDashboardAnalytics(timeRange: string = '30d'): Observable<AnalyticsResponse> {
    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/dashboard?timeRange=${timeRange}`);
  }

  /**
   * Get content-specific analytics
   */
  getContentAnalytics(contentId: string, timeRange: string = '30d'): Observable<AnalyticsResponse> {
    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/content/${contentId}?timeRange=${timeRange}`);
  }

  /**
   * Get user engagement analytics
   */
  getUserEngagementAnalytics(timeRange: string = '30d'): Observable<AnalyticsResponse> {
    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/engagement?timeRange=${timeRange}`);
  }

  /**
   * Get SEO performance analytics
   */
  getSEOAnalytics(timeRange: string = '30d'): Observable<AnalyticsResponse> {
    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/seo?timeRange=${timeRange}`);
  }

  /**
   * Get traffic source analytics
   */
  getTrafficSourceAnalytics(timeRange: string = '30d'): Observable<AnalyticsResponse> {
    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/traffic-sources?timeRange=${timeRange}`);
  }

  /**
   * Get content performance comparison
   */
  getContentPerformanceComparison(contentIds: string[], timeRange: string = '30d'): Observable<AnalyticsResponse> {
    return this.http.post<AnalyticsResponse>(`${this.apiUrl}/analytics/compare`, {
      contentIds,
      timeRange
    });
  }

  /**
   * Export analytics data
   */
  exportAnalyticsData(timeRange: string = '30d', format: 'csv' | 'json' = 'csv'): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/analytics/export?timeRange=${timeRange}&format=${format}`, {
      responseType: 'blob'
    });
  }

  /**
   * Get real-time analytics
   */
  getRealTimeAnalytics(): Observable<AnalyticsResponse> {
    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/realtime`);
  }
}
