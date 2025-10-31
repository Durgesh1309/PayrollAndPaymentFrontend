import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AdminOrgBankKycModalComponent } from '../admin-org-bank-kyc-modal-component/admin-org-bank-kyc-modal-component';


interface OrgBankAccountDTO {
  id: number;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  verified: boolean;
  kycStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  organizationId?: number;
  organizationName?: string;
}

@Component({
  selector: 'app-admin-org-bank-kyc-list',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminOrgBankKycModalComponent],
  template: `
    <div class="review-container">
      <h2>Organization Bank Account KYC Reviews</h2>
      <p class="subtitle">Review and approve organization bank accounts for salary disbursement</p>

      <div *ngIf="loading" class="loading-msg">
        <div class="spinner"></div>
        <p>Loading pending bank accounts...</p>
      </div>
      
      <div *ngIf="error" class="error-msg">{{ error }}</div>
      
      <div *ngIf="!loading && !bankAccounts.length && !error" class="empty-state">
        <div class="empty-icon">✅</div>
        <h3>No Pending Organization Bank KYC Reviews</h3>
        <p>All organization bank accounts have been reviewed.</p>
      </div>

      <table *ngIf="!loading && bankAccounts.length" class="review-table">
        <thead>
          <tr>
            <th>Organization</th>
            <th>Account Holder</th>
            <th>Account Number</th>
            <th>IFSC</th>
            <th>Bank Name</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let acc of bankAccounts">
            <td><span class="org-name">{{ acc.organizationName || 'N/A' }}</span></td>
            <td>{{ acc.accountHolderName }}</td>
            <td>{{ acc.accountNumber }}</td>
            <td>{{ acc.ifscCode }}</td>
            <td>{{ acc.bankName }}</td>
            <td><span class="status-badge" [class]="acc.kycStatus.toLowerCase()">{{ acc.kycStatus }}</span></td>
            <td><button class="review-btn" (click)="openReview(acc)">Review</button></td>
          </tr>
        </tbody>
      </table>

      <app-admin-org-bank-kyc-modal
        *ngIf="showModal && selectedBankAccount"
        [bankAccount]="selectedBankAccount"
        (close)="onReviewComplete()">
      </app-admin-org-bank-kyc-modal>
    </div>
  `,
  styles: [`
    .review-container {
      padding: 2rem;
    }

    h2 {
      color: #2dd7e3;
      font-size: 1.8rem;
      margin: 0 0 0.5rem 0;
      font-weight: 600;
    }

    .subtitle {
      color: #8395b0;
      margin: 0 0 2rem 0;
      font-size: 1rem;
    }

    .loading-msg {
      background: #20293d;
      padding: 3rem;
      border-radius: 10px;
      text-align: center;
      color: #2dd7e3;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .spinner {
      border: 4px solid #283345;
      border-top-color: #2dd7e3;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .empty-state {
      background: #20293d;
      padding: 4rem 2rem;
      border-radius: 10px;
      text-align: center;
      color: #fff;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .empty-state h3 {
      color: #2dd7e3;
      font-size: 1.5rem;
      margin: 0 0 1rem 0;
      font-weight: 600;
    }

    .empty-state p {
      color: #8395b0;
      font-size: 1rem;
      margin: 0;
    }

    .error-msg {
      background: #e74c3c;
      color: white;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
    }

    .review-table {
      width: 100%;
      border-collapse: collapse;
      background: #20293d;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }

    .review-table thead {
      background: #283345;
    }

    .review-table th {
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      color: #2dd7e3;
      border-bottom: 2px solid #161c26;
      font-size: 0.95rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .review-table tbody tr {
      border-bottom: 1px solid #283345;
      transition: background 0.3s;
    }

    .review-table tbody tr:hover {
      background: #283345;
    }

    .review-table td {
      padding: 1rem;
      color: #fff;
      font-size: 0.95rem;
    }

    .org-name {
      color: #2dd7e3;
      font-weight: 600;
    }

    .status-badge {
      display: inline-block;
      padding: 0.35rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-badge.pending {
      background: #f39c12;
      color: #181d23;
    }

    .status-badge.verified {
      background: #27ae60;
      color: white;
    }

    .status-badge.rejected {
      background: #e74c3c;
      color: white;
    }

    .review-btn {
      background: #2dd7e3;
      color: #181d23;
      border: none;
      padding: 0.6rem 1.2rem;
      border-radius: 7px;
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.3s;
    }

    .review-btn:hover {
      background: #26c2cf;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(45, 215, 227, 0.3);
    }
  `]
})
export class BankAdminOrgBankKycListComponent implements OnInit {
  bankAccounts: OrgBankAccountDTO[] = [];
  loading = false;
  error = '';
  selectedBankAccount?: OrgBankAccountDTO;
  showModal = false;

  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadBankAccounts();
  }

  loadBankAccounts() {
  this.loading = true;
  this.error = '';

  const token = localStorage.getItem('jwtToken');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

  // ✅ CORRECTED URL - add /bank-accounts/ prefix
  this.http.get<OrgBankAccountDTO[]>(`${this.baseUrl}/bank-accounts/bank-admin/organization-bank-accounts/pending`, { headers })
    .subscribe({
      next: accounts => {
        this.bankAccounts = accounts;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load bank accounts: ' + (err.error?.message || err.message);
        this.loading = false;
      }
    });
}

  openReview(bankAccount: OrgBankAccountDTO) {
    this.selectedBankAccount = bankAccount;
    this.showModal = true;
  }

  onReviewComplete() {
    this.showModal = false;
    this.selectedBankAccount = undefined;
    this.loadBankAccounts();
  }
}
