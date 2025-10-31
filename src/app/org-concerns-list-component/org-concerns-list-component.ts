// org-concerns-list-component.ts - UPDATED VERSION
import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ExportService } from '../Services/export-service';


@Component({
  selector: 'app-org-concerns-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './org-concerns-list-component.html',
  styleUrls: ['./org-concerns-list-component.css']
})
export class OrgConcernsListComponent implements OnInit {
  @Input() orgId!: number;

  backendUrl = 'http://localhost:8080';
  concerns: any[] = [];
  filteredConcerns: any[] = [];
  selectedConcern: any = null;
  isLoading = false;
  errorMessage = '';

  // ✅ Enhanced Filters
  showAdvancedFilters = false;
  filters = {
    status: [] as string[],  // Multiple status selection
    category: [] as string[], // Multiple category selection
    employeeId: '',
    search: '',
    dateField: 'updatedAt',
    fromDate: '',
    toDate: '',
    sortBy: 'updatedAt',
    sortDir: 'DESC'
  };

  // Available filter options
  statusOptions = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
  categoryOptions = ['PAYSLIP', 'SALARY', 'PAYMENT_STATUS', 'GENERAL'];

  // Export state
  isExporting = false;

  // ... (keep all existing properties: showDetailModal, concernEvents, etc.)
  showDetailModal = false;
  concernEvents: any[] = [];
  newComment: string = '';
  newStatus: string = '';
  statusNote: string = '';
  isSubmittingComment = false;
  isUpdatingStatus = false;

  showToast = false;
  toastMessage = '';
  toastType: 'success' | 'error' | 'info' = 'info';

  constructor(
    private http: HttpClient,
    private exportService: ExportService
  ) {}

  ngOnInit(): void {
    this.loadConcerns();
  }

  // ✅ NEW - Load concerns with advanced filters
  loadConcerns(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    // Build query parameters
    let url = `${this.backendUrl}/api/organization/${this.orgId}/concerns-filtered?`;
    
    // Add filters
    if (this.filters.status.length > 0) {
      this.filters.status.forEach(s => url += `status=${s}&`);
    }
    if (this.filters.category.length > 0) {
      this.filters.category.forEach(c => url += `category=${c}&`);
    }
    if (this.filters.employeeId) {
      url += `employeeId=${this.filters.employeeId}&`;
    }
    if (this.filters.search) {
      url += `search=${encodeURIComponent(this.filters.search)}&`;
    }
    if (this.filters.fromDate) {
      url += `fromDate=${this.filters.fromDate}&`;
    }
    if (this.filters.toDate) {
      url += `toDate=${this.filters.toDate}&`;
    }
    url += `sortBy=${this.filters.sortBy}&sortDir=${this.filters.sortDir}`;

    this.http.get<any>(url, { headers }).subscribe({
      next: (response) => {
        this.concerns = response.content || [];
        this.filteredConcerns = this.concerns;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to load concerns';
        this.isLoading = false;
      }
    });
  }

  // ✅ NEW - Apply filters
  applyFilters(): void {
    this.loadConcerns();
  }

  // ✅ NEW - Clear all filters
  clearFilters(): void {
    this.filters = {
      status: [],
      category: [],
      employeeId: '',
      search: '',
      dateField: 'updatedAt',
      fromDate: '',
      toDate: '',
      sortBy: 'updatedAt',
      sortDir: 'DESC'
    };
    this.loadConcerns();
  }

  // ✅ NEW - Export to CSV
  exportCsv(): void {
    this.isExporting = true;
    const exportFilters = {
      status: this.filters.status,
      category: this.filters.category,
      employeeId: this.filters.employeeId,
      search: this.filters.search,
      fromDate: this.filters.fromDate,
      toDate: this.filters.toDate,
      sortBy: this.filters.sortBy,
      sortDir: this.filters.sortDir
    };

    this.exportService.exportConcernsCsv(this.orgId, exportFilters).subscribe({
      next: (blob) => {
        const filename = `Concerns_${this.orgId}_${new Date().toISOString().slice(0,10)}.csv`;
        this.exportService.downloadFile(blob, filename);
        this.showToastNotification('✓ CSV exported successfully', 'success');
        this.isExporting = false;
      },
      error: (err) => {
        this.showToastNotification('Failed to export CSV', 'error');
        this.isExporting = false;
      }
    });
  }

  // ✅ NEW - Export to PDF
  exportPdf(): void {
    this.isExporting = true;
    const exportFilters = {
      status: this.filters.status,
      category: this.filters.category,
      employeeId: this.filters.employeeId,
      search: this.filters.search,
      fromDate: this.filters.fromDate,
      toDate: this.filters.toDate,
      sortBy: this.filters.sortBy,
      sortDir: this.filters.sortDir
    };

    this.exportService.exportConcernsPdf(this.orgId, exportFilters).subscribe({
      next: (blob) => {
        const filename = `Concerns_${this.orgId}_${new Date().toISOString().slice(0,10)}.pdf`;
        this.exportService.downloadFile(blob, filename);
        this.showToastNotification('✓ PDF exported successfully', 'success');
        this.isExporting = false;
      },
      error: (err) => {
        this.showToastNotification('Failed to export PDF', 'error');
        this.isExporting = false;
      }
    });
  }

  // ✅ NEW - Toggle status filter
  toggleStatusFilter(status: string): void {
    const index = this.filters.status.indexOf(status);
    if (index > -1) {
      this.filters.status.splice(index, 1);
    } else {
      this.filters.status.push(status);
    }
  }

  // ✅ NEW - Toggle category filter
  toggleCategoryFilter(category: string): void {
    const index = this.filters.category.indexOf(category);
    if (index > -1) {
      this.filters.category.splice(index, 1);
    } else {
      this.filters.category.push(category);
    }
  }

  // ... (keep all existing methods: openConcernDetail, addComment, updateStatus, etc.)
  
  openConcernDetail(concern: any): void {
    this.selectedConcern = concern;
    this.newStatus = concern.status;
    this.loadConcernDetail(concern.id);
    this.showDetailModal = true;
  }

  loadConcernDetail(concernId: number): void {
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<any>(
      `${this.backendUrl}/api/organization/${this.orgId}/concerns/${concernId}`,
      { headers }
    ).subscribe({
      next: (response) => {
        this.selectedConcern = response;
        this.concernEvents = response.events || [];
        this.newStatus = response.status;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load concern details';
        this.showToastNotification('Failed to load concern details', 'error');
      }
    });
  }

  addComment(): void {
    if (!this.newComment || this.newComment.trim().length < 5) {
      this.showToastNotification('Comment must be at least 5 characters', 'error');
      return;
    }

    this.isSubmittingComment = true;

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const payload = { note: this.newComment.trim() };

    this.http.post(
      `${this.backendUrl}/api/organization/${this.orgId}/concerns/${this.selectedConcern.id}/comments`,
      payload,
      { headers }
    ).subscribe({
      next: () => {
        this.newComment = '';
        this.loadConcernDetail(this.selectedConcern.id);
        this.loadConcerns();
        this.isSubmittingComment = false;
        this.showToastNotification('✓ Comment added successfully', 'success');
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to add comment';
        this.showToastNotification(this.errorMessage, 'error');
        this.isSubmittingComment = false;
      }
    });
  }

  updateStatus(): void {
    if (this.newStatus === 'CLOSED' && this.selectedConcern.status !== 'RESOLVED') {
      this.showToastNotification('⚠️ Cannot close concern. Please mark as RESOLVED first', 'error');
      return;
    }

    if (!this.newStatus || this.newStatus === this.selectedConcern.status) {
      this.showToastNotification('Please select a different status', 'error');
      return;
    }

    if (!this.statusNote || this.statusNote.trim().length < 5) {
      this.showToastNotification('Please enter a note (minimum 5 characters)', 'error');
      return;
    }

    this.isUpdatingStatus = true;
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const payload = { toStatus: this.newStatus, note: this.statusNote.trim() };

    this.http.patch(
      `${this.backendUrl}/api/organization/${this.orgId}/concerns/${this.selectedConcern.id}/status`,
      payload,
      { headers }
    ).subscribe({
      next: () => {
        this.statusNote = '';
        this.loadConcernDetail(this.selectedConcern.id);
        this.loadConcerns();
        this.isUpdatingStatus = false;
        this.showToastNotification('✓ Status updated successfully', 'success');
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to update status';
        this.showToastNotification(this.errorMessage, 'error');
        this.isUpdatingStatus = false;
      }
    });
  }

  showToastNotification(message: string, type: 'success' | 'error' | 'info'): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;

    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

  closeModal(): void {
    this.showDetailModal = false;
    this.selectedConcern = null;
    this.concernEvents = [];
    this.newComment = '';
    this.newStatus = '';
    this.statusNote = '';
  }

  getStatusClass(status: string): string {
    const statusMap: any = {
      'OPEN': 'status-open',
      'IN_PROGRESS': 'status-in-progress',
      'RESOLVED': 'status-resolved',
      'CLOSED': 'status-closed'
    };
    return statusMap[status] || '';
  }

  getCategoryLabel(category: string): string {
    const categoryMap: any = {
      'PAYSLIP': 'Payslip Issue',
      'SALARY': 'Salary Related',
      'PAYMENT_STATUS': 'Payment Status',
      'GENERAL': 'General Query'
    };
    return categoryMap[category] || category;
  }

  getAvailableStatuses(): string[] {
    const currentStatus = this.selectedConcern.status;
    
    if (currentStatus === 'OPEN') {
      return ['IN_PROGRESS', 'RESOLVED'];
    } else if (currentStatus === 'IN_PROGRESS') {
      return ['OPEN', 'RESOLVED'];
    } else if (currentStatus === 'RESOLVED') {
      return ['IN_PROGRESS', 'CLOSED'];
    } else if (currentStatus === 'CLOSED') {
      return [];
    }
    
    return ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
  }

  isConcernClosed(): boolean {
    return this.selectedConcern?.status === 'CLOSED';
  }
}
