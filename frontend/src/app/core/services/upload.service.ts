import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UploadedFile {
  _id: string;
  originalName: string;
  filename: string;
  mimetype: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  path: string;
  uploadedBy: string;
  uploadedAt: Date;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    format?: string;
    tags?: string[];
    description?: string;
    alt?: string;
    caption?: string;
  };
  permissions: {
    public: boolean;
    allowedUsers: string[];
    allowedRoles: string[];
  };
  usage: {
    usedInContent: string[];
    downloadCount: number;
    lastAccessed: Date;
  };
}

export interface UploadProgress {
  progress: number;
  loaded: number;
  total: number;
  filename: string;
  status: 'uploading' | 'processing' | 'completed' | 'error';
  message?: string;
}

export interface UploadResponse {
  message: string;
  file: UploadedFile;
}

export interface FileListResponse {
  message: string;
  files: UploadedFile[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface FileSearchParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  size?: {
    min?: number;
    max?: number;
  };
  dateRange?: {
    start?: string;
    end?: string;
  };
  tags?: string[];
  uploadedBy?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  /**
   * Upload single file
   */
  uploadFile(file: File, metadata?: any): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }
    
    return this.http.post<UploadResponse>(`${this.apiUrl}/upload/file`, formData);
  }

  /**
   * Upload multiple files
   */
  uploadMultipleFiles(files: File[], metadata?: any): Observable<UploadResponse[]> {
    const formData = new FormData();
    
    files.forEach((file, index) => {
      formData.append('files', file);
      if (metadata && metadata[index]) {
        formData.append(`metadata[${index}]`, JSON.stringify(metadata[index]));
      }
    });
    
    return this.http.post<UploadResponse[]>(`${this.apiUrl}/upload/multiple`, formData);
  }

  /**
   * Upload file with progress tracking
   */
  uploadFileWithProgress(file: File, metadata?: any): Observable<UploadProgress> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }
    
    return this.http.post(`${this.apiUrl}/upload/file`, formData, {
      reportProgress: true,
      observe: 'events'
    }).pipe(
      map((event: HttpEvent<any>) => {
        switch (event.type) {
          case HttpEventType.UploadProgress:
            const progress = Math.round(100 * event.loaded / (event.total || 0));
            return {
              progress,
              loaded: event.loaded,
              total: event.total || 0,
              filename: file.name,
              status: 'uploading' as const
            };
          case HttpEventType.Response:
            return {
              progress: 100,
              loaded: file.size,
              total: file.size,
              filename: file.name,
              status: 'completed' as const
            };
          default:
            return {
              progress: 0,
              loaded: 0,
              total: file.size,
              filename: file.name,
              status: 'uploading' as const
            };
        }
      })
    );
  }

  /**
   * Get all uploaded files
   */
  getFiles(params: FileSearchParams = {}): Observable<FileListResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === 'size' && typeof value === 'object') {
          if (value.min !== undefined) queryParams.append('sizeMin', value.min.toString());
          if (value.max !== undefined) queryParams.append('sizeMax', value.max.toString());
        } else if (key === 'dateRange' && typeof value === 'object') {
          if (value.start) queryParams.append('dateStart', value.start);
          if (value.end) queryParams.append('dateEnd', value.end);
        } else if (key === 'tags' && Array.isArray(value)) {
          value.forEach(tag => queryParams.append('tags', tag));
        } else {
          queryParams.append(key, value.toString());
        }
      }
    });
    
    return this.http.get<FileListResponse>(`${this.apiUrl}/upload/files?${queryParams.toString()}`);
  }

  /**
   * Get file by ID
   */
  getFile(fileId: string): Observable<UploadResponse> {
    return this.http.get<UploadResponse>(`${this.apiUrl}/upload/files/${fileId}`);
  }

  /**
   * Update file metadata
   */
  updateFileMetadata(fileId: string, metadata: any): Observable<UploadResponse> {
    return this.http.put<UploadResponse>(`${this.apiUrl}/upload/files/${fileId}/metadata`, metadata);
  }

  /**
   * Delete file
   */
  deleteFile(fileId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/upload/files/${fileId}`);
  }

  /**
   * Bulk delete files
   */
  bulkDeleteFiles(fileIds: string[]): Observable<{ message: string; deletedCount: number }> {
    return this.http.post<{ message: string; deletedCount: number }>(`${this.apiUrl}/upload/bulk-delete`, {
      fileIds
    });
  }

  /**
   * Generate thumbnail for file
   */
  generateThumbnail(fileId: string, options?: {
    width?: number;
    height?: number;
    quality?: number;
    format?: 'jpeg' | 'png' | 'webp';
  }): Observable<{ message: string; thumbnailUrl: string }> {
    return this.http.post<{ message: string; thumbnailUrl: string }>(`${this.apiUrl}/upload/files/${fileId}/thumbnail`, options);
  }

  /**
   * Search files
   */
  searchFiles(query: string, params: Omit<FileSearchParams, 'search'> = {}): Observable<FileListResponse> {
    const searchParams = { ...params, search: query };
    return this.getFiles(searchParams);
  }

  /**
   * Get file usage statistics
   */
  getFileUsageStats(fileId: string): Observable<{ message: string; stats: any }> {
    return this.http.get<{ message: string; stats: any }>(`${this.apiUrl}/upload/files/${fileId}/usage`);
  }

  /**
   * Get upload statistics
   */
  getUploadStats(timeRange: string = '30d'): Observable<{ message: string; stats: any }> {
    return this.http.get<{ message: string; stats: any }>(`${this.apiUrl}/upload/stats?timeRange=${timeRange}`);
  }

  /**
   * Get file types statistics
   */
  getFileTypeStats(): Observable<{ message: string; stats: any }> {
    return this.http.get<{ message: string; stats: any }>(`${this.apiUrl}/upload/file-types`);
  }

  /**
   * Get storage usage
   */
  getStorageUsage(): Observable<{ message: string; usage: any }> {
    return this.http.get<{ message: string; usage: any }>(`${this.apiUrl}/upload/storage`);
  }

  /**
   * Download file
   */
  downloadFile(fileId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/upload/files/${fileId}/download`, {
      responseType: 'blob'
    });
  }

  /**
   * Get file preview URL
   */
  getFilePreviewUrl(fileId: string): string {
    return `${this.apiUrl}/upload/files/${fileId}/preview`;
  }

  /**
   * Get file download URL
   */
  getFileDownloadUrl(fileId: string): string {
    return `${this.apiUrl}/upload/files/${fileId}/download`;
  }
}
