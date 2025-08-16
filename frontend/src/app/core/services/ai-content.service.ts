import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ContentGenerationRequest {
  topic: string;
  contentType: string;
  tone: string;
  length: string;
  keywords?: string[];
}

export interface GeneratedContent {
  title: string;
  content: string;
  excerpt: string;
  suggestedTags: string[];
  suggestedCategories: string[];
}

export interface ContentAnalysis {
  seoScore: number;
  readabilityScore: number;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  keywordDensity: Array<{
    keyword: string;
    count: number;
    density: number;
  }>;
  seoRecommendations: string[];
  readabilitySuggestions: string[];
  readingLevel: string;
  structure: string;
}

@Injectable({
  providedIn: 'root'
})
export class AIContentService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  /**
   * Generate content using AI
   */
  generateContent(request: ContentGenerationRequest): Observable<{ message: string; content: GeneratedContent }> {
    return this.http.post<{ message: string; content: GeneratedContent }>(
      `${this.apiUrl}/ai/generate`,
      request
    );
  }

  /**
   * Get AI-powered tag suggestions
   */
  suggestTags(content: string, title: string): Observable<{ message: string; tags: string[] }> {
    return this.http.post<{ message: string; tags: string[] }>(
      `${this.apiUrl}/ai/suggest-tags`,
      { content, title }
    );
  }

  /**
   * Generate AI-powered title suggestions
   */
  generateTitles(content: string, topic?: string, tone: string = 'professional'): Observable<{ message: string; titles: string[] }> {
    return this.http.post<{ message: string; titles: string[] }>(
      `${this.apiUrl}/ai/generate-title`,
      { content, topic, tone }
    );
  }

  /**
   * Generate AI-powered excerpt
   */
  generateExcerpt(content: string, title?: string, tone: string = 'professional', length: 'short' | 'medium' | 'long' = 'medium'): Observable<{ message: string; excerpt: string }> {
    return this.http.post<{ message: string; excerpt: string }>(
      `${this.apiUrl}/ai/generate-excerpt`,
      { content, title, tone, length }
    );
  }

  /**
   * Analyze content for SEO and readability
   */
  analyzeContent(content: string, title: string): Observable<{ message: string; analysis: ContentAnalysis }> {
    return this.http.post<{ message: string; analysis: ContentAnalysis }>(
      `${this.apiUrl}/ai/analyze-content`,
      { content, title }
    );
  }

  /**
   * Get AI suggestions to improve existing content
   */
  improveContent(contentId: string, content: string, title: string): Observable<{ message: string; suggestions: string[] }> {
    return this.http.post<{ message: string; suggestions: string[] }>(
      `${this.apiUrl}/ai/improve`,
      { contentId, content, title }
    );
  }
}
