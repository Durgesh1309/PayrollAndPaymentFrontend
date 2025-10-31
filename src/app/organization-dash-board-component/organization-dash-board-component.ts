import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AddEmployeeComponent } from '../add-employee-component/add-employee-component';
import { SalaryTemplateComponent } from '../salary-template-component/salary-template-component';
import { EmployeeListComponent } from '../employee-list-component/employee-list-component';
import { DocumentReviewListComponent } from '../document-review-list-component/document-review-list-component';
import { BankKycReviewListComponent } from '../bank-kyc-review-list-component/bank-kyc-review-list-component';
import { OrgBankAccountComponent } from '../organization-bank-account-component/organization-bank-account-component';
import { PayrollDisbursementComponent } from '../payroll-disbursement-component/payroll-disbursement-component';
import { OrgConcernsListComponent } from '../org-concerns-list-component/org-concerns-list-component'; // ✅ NEW
import { VendorListComponent } from '../vendor-list-component/vendor-list-component';
import { VendorPaymentBatchComponent } from '../vendor-payment-batch-component/vendor-payment-batch-component';
import { EmployeeBulkUploadComponent } from '../employee-bulk-upload-component/employee-bulk-upload-component';


interface OrgDocumentStatus {
  id: number;
  name: string;
  filename: string;
  fileType: string;
  url: string;
  verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason: string | null;
  reviewer: string | null;
}


interface UserProfile {
  organizationId: number;
  organizationName: string;
  organizationStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | null;
  username: string;
}


@Component({
  selector: 'app-organization-dash-board-component',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    AddEmployeeComponent, 
    SalaryTemplateComponent,
    EmployeeListComponent,
    DocumentReviewListComponent,
    BankKycReviewListComponent,
    OrgBankAccountComponent,
    PayrollDisbursementComponent,
    OrgConcernsListComponent,VendorListComponent ,VendorPaymentBatchComponent,EmployeeBulkUploadComponent// ✅ NEW
  ],
  templateUrl: './organization-dash-board-component.html',
  styleUrls: ['./organization-dash-board-component.css']
})
export class OrganizationDashBoardComponent implements OnInit {
  // User & Organization Info
  orgName: string = '';
  username: string = '';
  organizationId: number = 0;
  organizationStatus: string | null = null;


  // Document Status
  docStatus: OrgDocumentStatus | null = null;
  docStepStatus: string = 'NOT_UPLOADED';
  selectedFile: File | null = null;


  // Statistics (Real Data)
  totalEmployees: number = 0;
  pendingDocCount: number = 0;
  pendingBankKycCount: number = 0;
  totalTemplates: number = 0;
  pendingConcernsCount: number = 0;  // ✅ NEW


  // UI State
  currentSection: string = 'dashboard';
  backendBaseUrl = 'http://localhost:8080';


  constructor(private http: HttpClient) {}


  ngOnInit(): void {
    this.fetchProfile();
  }


  fetchProfile(): void {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      alert('User not authenticated. Please login.');
      return;
    }


    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const url = `${this.backendBaseUrl}/api/auth/user`;


    this.http.get<UserProfile>(url, { headers }).subscribe({
      next: (user) => {
        if (!user.organizationId || user.organizationId === 0) {
          alert('Invalid organization ID detected. Please contact admin or re-login.');
          return;
        }


        this.organizationId = user.organizationId;
        localStorage.setItem('organizationId', String(this.organizationId));
        this.orgName = user.organizationName || user.username || 'Organization';
        this.username = user.username || 'User';
        this.organizationStatus = user.organizationStatus;


        this.fetchDocumentStatus(headers);
        
        // Fetch statistics if approved
        if (this.organizationStatus === 'APPROVED') {
          this.fetchStatistics(headers);
        }
      },
      error: (error) => {
        console.error('Failed to fetch profile', error);
        alert('Failed to load profile. Please try again.');
      }
    });
  }


  fetchDocumentStatus(headers: HttpHeaders): void {
    if (!this.organizationId || this.organizationId === 0) {
      console.warn('No organization ID available for fetching document status.');
      return;
    }


    const url = `${this.backendBaseUrl}/api/organization/${this.organizationId}/documents/status`;
    
    this.http.get<OrgDocumentStatus>(url, { headers }).subscribe({
      next: (resp) => {
        this.docStatus = resp;
        this.docStepStatus = resp?.verificationStatus ?? 'NOT_UPLOADED';
      },
      error: (error) => {
        console.error('Failed to fetch document status', error);
        this.docStepStatus = 'NOT_UPLOADED';
      }
    });
  }


  refreshData(): void {
    console.log('🔄 refreshData() called');
    const token = localStorage.getItem('jwtToken');
    if (token) {
      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
      this.fetchStatistics(headers);
    }
  }


  fetchStatistics(headers: HttpHeaders): void {
    console.log('📊 Fetching statistics...');
    
    // Fetch total employees
    this.http.get<any>(`${this.backendBaseUrl}/api/organization/${this.organizationId}/employees`, { headers })
      .subscribe({
        next: (response) => {
          if (response.content && Array.isArray(response.content)) {
            this.totalEmployees = response.totalElements || response.content.length;
          } else if (Array.isArray(response)) {
            this.totalEmployees = response.length;
          }
        },
        error: (err) => console.error('❌ Failed to fetch employees', err)
      });


    // Fetch pending documents count
    this.http.get<any[]>(`${this.backendBaseUrl}/api/documents/organization/${this.organizationId}/pending`, { headers })
      .subscribe({
        next: (docs) => {
          this.pendingDocCount = docs.length;
        },
        error: (err) => console.error('Failed to fetch pending documents', err)
      });


    // Fetch pending bank KYC count
    this.http.get<any[]>(`${this.backendBaseUrl}/api/bank-accounts/organization/${this.organizationId}/employees`, { headers })
      .subscribe({
        next: (accounts) => {
          this.pendingBankKycCount = accounts.filter(acc => acc.kycStatus === 'PENDING').length;
        },
        error: (err) => console.error('Failed to fetch bank accounts', err)
      });


    // Fetch salary templates count
    this.http.get<any[]>(`${this.backendBaseUrl}/api/organization/${this.organizationId}/salary-templates`, { headers })
      .subscribe({
        next: (templates) => {
          this.totalTemplates = templates.length;
        },
        error: (err) => console.error('Failed to fetch templates', err)
      });

    // ✅ NEW - Fetch pending concerns count
    this.http.get<any>(`${this.backendBaseUrl}/api/organization/${this.organizationId}/concerns?status=OPEN&status=IN_PROGRESS`, { headers })
      .subscribe({
        next: (response) => {
          this.pendingConcernsCount = response.totalElements || 0;
        },
        error: (err) => console.error('Failed to fetch concerns count', err)
      });
  }


  onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    if (!inputEl.files || inputEl.files.length === 0) {
      this.selectedFile = null;
      return;
    }


    const file = inputEl.files[0];
    if (file.type !== 'application/pdf' || file.size > 5 * 1024 * 1024) {
      alert('Please upload a PDF file smaller than 5MB.');
      this.selectedFile = null;
      return;
    }


    this.selectedFile = file;
  }


  uploadDoc(): void {
    if (!this.organizationId || this.organizationId === 0) {
      alert('Cannot upload document: organization ID is missing. Please login again.');
      return;
    }


    if (!this.selectedFile) {
      alert('Please select a valid PDF file to upload.');
      return;
    }


    const token = localStorage.getItem('jwtToken');
    if (!token) {
      alert('User not authenticated. Please login.');
      return;
    }


    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    const formData = new FormData();
    formData.append('documentName', 'Proof of Registration');
    formData.append('file', this.selectedFile);


    const url = `${this.backendBaseUrl}/api/organization/${this.organizationId}/documents/upload`;
    
    this.http.post<OrgDocumentStatus>(url, formData, { headers }).subscribe({
      next: (resp) => {
        this.docStatus = resp;
        this.docStepStatus = resp.verificationStatus || 'NOT_UPLOADED';
        this.selectedFile = null;
        alert('Upload successful! Document is pending review.');
      },
      error: (error) => {
        console.error('Upload failed:', error);
        alert('Upload failed: ' + (error.error?.message || 'Unknown error'));
      }
    });
  }


  showSection(section: string): void {
    this.currentSection = section;
    
    // Refresh stats when returning to dashboard
    if (section === 'dashboard' && this.organizationStatus === 'APPROVED') {
      this.refreshData();
    }
  }
}
