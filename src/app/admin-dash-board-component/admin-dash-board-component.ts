import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminOrganizations } from '../admin-organizations/admin-organizations';
import { AdminPendingDocumentsComponent } from '../admin-pending-documents-component/admin-pending-documents-component';
import { BankAdminOrgBankKycListComponent } from '../bank-admin-org-bank-kyc-list-component/bank-admin-org-bank-kyc-list-component';
import { BankPayrollBatchReviewComponent } from '../bank-payroll-batch-review.component/bank-payroll-batch-review.component';
import { BankApprovedBatchesComponent } from '../bank-approved-batches-component/bank-approved-batches-component';
import { VendorKycReviewComponent } from '../vendor-kyc-review-component/vendor-kyc-review-component';
import { BankVendorPaymentReviewComponent } from '../bank-vendor-payment-review-component/bank-vendor-payment-review-component';

@Component({
  selector: 'app-admin-dash-board-component',
  imports: [
    CommonModule,
    FormsModule,
    AdminOrganizations,
    AdminPendingDocumentsComponent,
    BankAdminOrgBankKycListComponent,
    BankPayrollBatchReviewComponent,
    BankApprovedBatchesComponent,
    VendorKycReviewComponent,
    BankVendorPaymentReviewComponent
  ],
  templateUrl: './admin-dash-board-component.html',
  styleUrl: './admin-dash-board-component.css'
})
export class AdminDashBoardComponent implements OnInit {
  adminName: string = '';
  
  stats = {
    pendingOrgs: 0,
    pendingDocs: 0,
    pendingBankKyc: 0,
    pendingPayrollBatches: 0,
    pendingVendorKyc: 0,          // ✅ ADDED
    pendingVendorPayments: 0      // ✅ ADDED
  };
  
  currentSection: string = 'dashboard';
  backendBaseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchProfile();
    this.fetchDashboardStats();
  }

  fetchProfile(): void {
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<any>(`${this.backendBaseUrl}/api/auth/user`, { headers }).subscribe({
      next: (user) => {
        this.adminName = user.username || 'Admin';
      },
      error: (err) => console.error('Failed to fetch profile', err)
    });
  }

  fetchDashboardStats(): void {
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    // Fetch pending organizations
    this.http.get<any[]>(`${this.backendBaseUrl}/api/bank-admin/organizations/pending`, { headers })
      .subscribe({
        next: (data) => {
          this.stats.pendingOrgs = data.length;
        },
        error: (err) => console.error('Failed to fetch pending orgs', err)
      });

    // Fetch pending documents
    this.http.get<any[]>(`${this.backendBaseUrl}/api/bank-admin/documents/pending`, { headers })
      .subscribe({
        next: (data) => {
          this.stats.pendingDocs = data.length;
        },
        error: (err) => console.error('Failed to fetch pending docs', err)
      });

    // Fetch pending payroll batches
    this.http.get<any[]>(`${this.backendBaseUrl}/api/bank-admin/payroll/batches/pending`, { headers })
      .subscribe({
        next: (data) => {
          this.stats.pendingPayrollBatches = data.length;
        },
        error: (err) => console.error('Failed to fetch pending batches', err)
      });

    // ✅ ADDED: Fetch pending vendor KYC
    this.http.get<any[]>(`${this.backendBaseUrl}/api/bank-admin/vendors/all`, { headers })
      .subscribe({
        next: (data) => {
          // Count vendors with PENDING KYC status
          this.stats.pendingVendorKyc = data.filter(v => v.kycStatus === 'PENDING').length;
        },
        error: (err) => console.error('Failed to fetch vendor KYC stats', err)
      });

    // ✅ ADDED: Fetch pending vendor payment batches
    this.http.get<any[]>(`${this.backendBaseUrl}/api/bank-admin/vendor-payments/batches/pending`, { headers })
      .subscribe({
        next: (data) => {
          this.stats.pendingVendorPayments = data.length;
        },
        error: (err) => console.error('Failed to fetch vendor payment batches', err)
      });
  }

  showSection(section: string): void {
    this.currentSection = section;
    
    // Refresh stats when returning to dashboard
    if (section === 'dashboard') {
      this.fetchDashboardStats();
    }
  }

  onBatchReviewed(): void {
    // Refresh dashboard stats after batch review
    this.fetchDashboardStats();
  }
}
