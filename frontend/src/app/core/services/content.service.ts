import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Content {
  _id?: string;
  title: string;
  slug?: string;
  content: string;
  excerpt?: string;
  author?: {
    _id: string;
    firstName: string;
    lastName: string;
    fullName?: string;
  } | string;
  status: 'draft' | 'published' | 'archived';
  contentType: 'article' | 'blog' | 'page' | 'news';
  categories: string[];
  tags: string[];
  featuredImage?: {
    url: string;
    alt: string;
    caption: string;
  };
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    canonicalUrl?: string;
    ogImage?: string;
  };
  aiAnalysis?: {
    seoScore: number;
    readabilityScore: number;
    keywordDensity: Array<{
      keyword: string;
      density: number;
      count: number;
    }>;
    suggestions: string[];
  };
  analytics?: {
    views: number;
    likes: number;
    shares: number;
    comments: number;
    avgTimeOnPage: number;
  };
  publishedAt?: Date;
  scheduledFor?: Date;
  isFeatured?: boolean;
  allowComments?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ContentCreateRequest {
  title: string;
  content: string;
  excerpt?: string;
  contentType?: 'article' | 'blog' | 'page' | 'news';
  categories: string[];
  tags: string[];
  status: 'draft' | 'published' | 'archived';
  featuredImage?: {
    url: string;
    alt: string;
    caption: string;
  };
  seo?: {
    metaTitle?: string | undefined;
    metaDescription?: string | undefined;
    keywords?: string[];
    canonicalUrl?: string;
    ogImage?: string;
  };
  scheduledFor?: Date;
  isFeatured?: boolean;
  allowComments?: boolean;
}

export interface ContentUpdateRequest extends Partial<ContentCreateRequest> {
  id: string;
}

export interface ContentListResponse {
  content: Content[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface ContentResponse {
  message: string;
  content: Content;
}

@Injectable({
  providedIn: 'root'
})
export class ContentService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  /**
   * Create new content
   */
  createContent(contentData: ContentCreateRequest): Observable<ContentResponse> {
    return this.http.post<ContentResponse>(`${this.apiUrl}/content`, contentData);
  }

  /**
   * Update existing content
   */
  updateContent(contentId: string, contentData: Partial<ContentCreateRequest>): Observable<ContentResponse> {
    return this.http.put<ContentResponse>(`${this.apiUrl}/content/${contentId}`, contentData);
  }

  /**
   * Get content by ID
   */
  getContent(contentId: string): Observable<{ content: Content }> {
    return this.http.get<{ content: Content }>(`${this.apiUrl}/content/${contentId}`);
  }

  /**
   * Get all content with pagination and filters
   */
  getContentList(params: {
    page?: number;
    limit?: number;
    status?: string;
    contentType?: string;
    category?: string;
    tag?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  } = {}): Observable<ContentListResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    });
    
    return this.http.get<ContentListResponse>(`${this.apiUrl}/content?${queryParams.toString()}`);
  }

  /**
   * Get contents with simplified parameters for the content list component
   */
  getContents(page: number = 1, search: string = '', status: string = '', category: string = ''): Observable<ContentListResponse> {
    const params: any = { page, limit: 12 };
    
    if (search) params.search = search;
    if (status) params.status = status;
    if (category) params.category = category;
    
    return this.getContentList(params);
  }

  /**
   * Get current user's content
   */
  getUserContent(params: {
    page?: number;
    limit?: number;
    status?: string;
  } = {}): Observable<ContentListResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    });
    
    return this.http.get<ContentListResponse>(`${this.apiUrl}/content/user/me?${queryParams.toString()}`);
  }

  /**
   * Update content status
   */
  updateContentStatus(contentId: string, status: 'draft' | 'published' | 'archived'): Observable<ContentResponse> {
    return this.http.patch<ContentResponse>(`${this.apiUrl}/content/${contentId}/status`, { status });
  }

  /**
   * Delete content
   */
  deleteContent(contentId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/content/${contentId}`);
  }

  /**
   * Search content
   */
  searchContent(query: string, params: {
    page?: number;
    limit?: number;
    status?: string;
  } = {}): Observable<ContentListResponse> {
    const searchParams = { ...params, search: query };
    return this.getContentList(searchParams);
  }

  /**
   * Get content statistics overview
   */
  getContentStats(): Observable<{ success: boolean; data: any }> {
    return this.http.get<{ success: boolean; data: any }>(`${this.apiUrl}/content/stats/overview`);
  }

  /**
   * Get all available content categories
   */
  getCategories(): Observable<{ success: boolean; data: string[] }> {
    return this.http.get<{ success: boolean; data: string[] }>(`${this.apiUrl}/content/categories`);
  }

  /**
   * Get all available content tags
   */
  getTags(): Observable<{ success: boolean; data: string[] }> {
    return this.http.get<{ success: boolean; data: string[] }>(`${this.apiUrl}/content/tags`);
  }

  /**
   * Duplicate existing content
   */
  duplicateContent(contentId: string): Observable<ContentResponse> {
    return this.http.post<ContentResponse>(`${this.apiUrl}/content/${contentId}/duplicate`, {});
  }

  /**
   * Perform bulk actions on content
   */
  bulkActions(action: string, contentIds: string[], data?: any): Observable<{ message: string; affectedCount: number }> {
    return this.http.post<{ message: string; affectedCount: number }>(`${this.apiUrl}/content/bulk-actions`, {
      action,
      contentIds,
      data
    });
  }

  /**
   * Export content data
   */
  exportContent(params: {
    format?: 'csv' | 'json';
    status?: string;
    category?: string;
  } = {}): Observable<Blob> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    });
    
    return this.http.get(`${this.apiUrl}/content/export?${queryParams.toString()}`, {
      responseType: 'blob'
    });
  }
}
