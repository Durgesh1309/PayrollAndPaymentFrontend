import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BankAccountDTO, OrganizationAdminKycService } from '../Services/organization-admin-kyc-service';
import { FormsModule } from '@angular/forms';
import { BankKycReviewModalComponent } from '../bank-kyc-review-modal-component/bank-kyc-review-modal-component';

@Component({
  selector: 'app-bank-kyc-review-list',
  standalone: true,
  imports: [CommonModule, FormsModule, BankKycReviewModalComponent],
  template: `
    <div class="review-container">
      <div *ngIf="loading" class="loading-msg">
        <div class="spinner"></div>
        <p>Loading bank accounts...</p>
      </div>
      
      <div *ngIf="error" class="error-msg">{{ error }}</div>
      
      <div *ngIf="!loading && !bankAccounts.length && !error" class="empty-state">
        <div class="empty-icon">🏦</div>
        <h3>No Pending Bank KYC Reviews</h3>
        <p>All employee bank accounts have been reviewed or no accounts have been submitted yet.</p>
      </div>

      <table *ngIf="!loading && bankAccounts.length" class="review-table">
        <thead>
          <tr>
            <th>Account Holder</th>
            <th>Account Number</th>
            <th>IFSC</th>
            <th>Bank Name</th>
            <th>KYC Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let acc of bankAccounts">
            <td>{{ acc.accountHolderName }}</td>
            <td>{{ acc.accountNumber }}</td>
            <td>{{ acc.ifscCode }}</td>
            <td>{{ acc.bankName }}</td>
            <td><span class="status-badge" [class]="acc.kycStatus.toLowerCase()">{{ acc.kycStatus }}</span></td>
            <td><button class="review-btn" (click)="openReview(acc)">Review</button></td>
          </tr>
        </tbody>
      </table>

      <app-bank-kyc-review-modal
        *ngIf="showModal && selectedBankAccount"
        [bankAccount]="selectedBankAccount"
        [orgId]="orgId"
        (close)="onReviewComplete()">
      </app-bank-kyc-review-modal>
    </div>
  `,
  styles: [`
    .review-container {
      padding: 1rem 0;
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

    .loading-msg p {
      margin: 0;
      font-size: 1.1rem;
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
      opacity: 0.5;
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
      max-width: 500px;
      margin: 0 auto;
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

    .review-table tbody tr:last-child {
      border-bottom: none;
    }

    .review-table td {
      padding: 1rem;
      color: #fff;
      font-size: 0.95rem;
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

    .status-badge.approved,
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

    .review-btn:active {
      transform: translateY(0);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .review-table {
        font-size: 0.85rem;
      }

      .review-table th,
      .review-table td {
        padding: 0.75rem 0.5rem;
      }

      .empty-state {
        padding: 3rem 1.5rem;
      }
    }
  `]
})
export class BankKycReviewListComponent implements OnInit {
  @Input() orgId!: number;
  @Output() reviewCompleted = new EventEmitter<void>();

  bankAccounts: BankAccountDTO[] = [];
  loading = false;
  error = '';

  selectedBankAccount?: BankAccountDTO;
  showModal = false;

  constructor(private service: OrganizationAdminKycService) {}

  ngOnInit() {
    this.loadBankAccounts();
  }

  loadBankAccounts() {
    this.loading = true;
    this.error = '';
    
    this.service.getPendingEmployeeBankAccounts(this.orgId).subscribe({
      next: accounts => {
        this.bankAccounts = accounts.filter(acc => acc.kycStatus === 'PENDING');
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load bank accounts: ' + (err.message || err.statusText);
        this.loading = false;
      }
    });
  }

  openReview(bankAccount: BankAccountDTO) {
    this.selectedBankAccount = bankAccount;
    this.showModal = true;
  }

  onReviewComplete() {
    this.showModal = false;
    this.selectedBankAccount = undefined;
    this.loadBankAccounts();
    this.reviewCompleted.emit();
  }
}
