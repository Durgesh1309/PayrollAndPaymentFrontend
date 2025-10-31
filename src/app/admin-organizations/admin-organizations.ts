import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Organization {
  id: number;
  name: string;
  contactNumber?: string;
  address?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminUser?: {
    username: string;
    email: string;
  };
}

@Component({
  selector: 'app-admin-organizations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-organizations.html',
  styleUrls: ['./admin-organizations.css']
})
export class AdminOrganizations implements OnInit {
  organizations: Organization[] = [];
  filteredOrganizations: Organization[] = [];
  selectedOrg: Organization | null = null;
  orgDocuments: any[] = [];
  orgStats: any = {};
  
  isLoading = false;
  showDetailModal = false;
  showApprovalModal = false;
  isSubmitting = false;
  
  // Filters
  filters = {
    search: '',
    status: '',
  };
  
  statusOptions = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'];
  
  // Approval Form
  approvalForm = {
    organizationId: 0,
    approve: true,
    rejectionReason: ''
  };
  
  backendUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadOrganizations();
  }

  loadOrganizations(): void {
    this.isLoading = true;
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const statusParam = this.filters.status && this.filters.status !== 'ALL' ? `?status=${this.filters.status}` : '';
    
    this.http.get<Organization[]>(`${this.backendUrl}/api/bank-admin/organizations/all${statusParam}`, { headers })
      .subscribe({
        next: (data) => {
          this.organizations = data;
          this.applyFilters();
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Failed to load organizations', err);
          this.isLoading = false;
        }
      });
  }

  applyFilters(): void {
    this.filteredOrganizations = this.organizations.filter(org => {
      const matchesSearch = !this.filters.search || 
        org.name.toLowerCase().includes(this.filters.search.toLowerCase()) ||
        org.adminUser?.email?.toLowerCase().includes(this.filters.search.toLowerCase());
      
      return matchesSearch;
    });
  }

  clearFilters(): void {
    this.filters = { search: '', status: '' };
    this.loadOrganizations();
  }

  openOrganizationDetail(org: Organization): void {
    this.selectedOrg = org;
    this.showDetailModal = true;
    this.loadOrganizationDetails(org.id);
  }

  loadOrganizationDetails(orgId: number): void {
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    // Load documents
    this.http.get<any[]>(`${this.backendUrl}/api/bank-admin/organizations/${orgId}/documents/all`, { headers })
      .subscribe({
        next: (docs) => { this.orgDocuments = docs; },
        error: (err) => console.error('Failed to load documents', err)
      });

    // Load stats
    this.http.get<any>(`${this.backendUrl}/api/bank-admin/organizations/${orgId}/stats`, { headers })
      .subscribe({
        next: (stats) => { this.orgStats = stats; },
        error: (err) => console.error('Failed to load stats', err)
      });
  }

  closeDetailModal(): void {
    this.showDetailModal = false;
    this.selectedOrg = null;
    this.orgDocuments = [];
    this.orgStats = {};
  }

  openApprovalModal(org: Organization, approve: boolean): void {
    this.approvalForm = {
      organizationId: org.id,
      approve: approve,
      rejectionReason: ''
    };
    this.showApprovalModal = true;
  }

  submitApproval(): void {
    if (!this.approvalForm.approve && !this.approvalForm.rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    this.isSubmitting = true;
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.post(`${this.backendUrl}/api/bank-admin/organizations/approval`, this.approvalForm, { headers })
      .subscribe({
        next: () => {
          alert('Organization status updated successfully');
          this.showApprovalModal = false;
          this.closeDetailModal();
          this.loadOrganizations();
          this.isSubmitting = false;
        },
        error: (err) => {
          console.error('Failed to update organization', err);
          alert('Failed to update organization status');
          this.isSubmitting = false;
        }
      });
  }

  getStatusClass(status: string): string {
    const statusMap: any = {
      'PENDING': 'status-pending',
      'APPROVED': 'status-approved',
      'REJECTED': 'status-rejected'
    };
    return statusMap[status] || '';
  }

  exportCsv(): void {
    const csvData = this.generateCsvData();
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const filename = `Organizations_${new Date().toISOString().slice(0,10)}.csv`;
    
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private generateCsvData(): string {
    const headers = ['ID', 'Name', 'Contact', 'Email', 'Status'];
    const rows = this.filteredOrganizations.map(org => [
      org.id,
      org.name,
      org.contactNumber || '',
      org.adminUser?.email || '',
      org.status
    ]);

    return '\ufeff' + [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
  }
}
