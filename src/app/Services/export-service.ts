// src/app/services/export.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ExportService {
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('jwtToken') || '';
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  private buildHttpParams(filters: any): HttpParams {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key];
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(v => params = params.append(key, v));
        } else {
          params = params.set(key, value);
        }
      }
    });
    
    return params;
  }

  // Concerns Export
  exportConcernsCsv(orgId: number, filters: any): Observable<Blob> {
    let params = this.buildHttpParams(filters);
    return this.http.get(
      `${this.baseUrl}/organization/${orgId}/concerns-filtered/export.csv`,
      { headers: this.getAuthHeaders(), params, responseType: 'blob' }
    );
  }

  exportConcernsPdf(orgId: number, filters: any): Observable<Blob> {
    let params = this.buildHttpParams(filters);
    return this.http.get(
      `${this.baseUrl}/organization/${orgId}/concerns-filtered/export.pdf`,
      { headers: this.getAuthHeaders(), params, responseType: 'blob' }
    );
  }

  // Helper method to trigger download
  downloadFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
