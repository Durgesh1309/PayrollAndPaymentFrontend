import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface BankAccountDTO {
  id?: number;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  verified: boolean;
  kycStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
}

@Component({
  selector: 'app-org-bank-account',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="bank-account-container">
    <h2>Organization Bank Account</h2>
    <p class="subtitle">Manage your organization's bank account for salary disbursement</p>

    <!-- Loading State -->
    <div *ngIf="loading" class="loading-msg">
      <div class="spinner"></div>
      <p>Loading bank accounts...</p>
    </div>

    <!-- Error Message -->
    <div *ngIf="errorMessage" class="error-msg">
      <span class="icon">⚠</span> {{ errorMessage }}
    </div>

    <!-- Success Message -->
    <div *ngIf="successMessage" class="success-msg">
      ✓ {{ successMessage }}
    </div>

    <!-- Bank Account Display -->
    <div *ngIf="!loading && bankAccounts.length > 0" class="account-list">
      <div *ngFor="let account of bankAccounts" class="account-card">
        <div class="account-header">
          <h3>{{ account.bankName }}</h3>
          <span class="status-badge" [class]="account.kycStatus.toLowerCase()">
            {{ account.kycStatus }}
          </span>
        </div>
        <div class="account-details">
          <div class="detail-row">
            <span class="label">Account Holder:</span>
            <span class="value">{{ account.accountHolderName }}</span>
          </div>
          <div class="detail-row">
            <span class="label">Account Number:</span>
            <span class="value">{{ account.accountNumber }}</span>
          </div>
          <div class="detail-row">
            <span class="label">IFSC Code:</span>
            <span class="value">{{ account.ifscCode }}</span>
          </div>
        </div>
        
        <!-- Status Messages -->
        <div *ngIf="account.kycStatus === 'PENDING'" class="status-info pending-info">
          <span class="icon">⏳</span>
          <span>Your bank account is under review. Please wait for bank admin approval.</span>
        </div>
        <div *ngIf="account.kycStatus === 'VERIFIED'" class="status-info verified-info">
          <span class="icon">✓</span>
          <span>Bank account verified! You can now process salary disbursements.</span>
        </div>
        <div *ngIf="account.kycStatus === 'REJECTED'" class="status-info rejected-info">
          <span class="icon">✗</span>
          <span>Bank account rejected. You can submit a new account with correct details.</span>
        </div>
      </div>
    </div>

    <!-- Add Bank Account Form -->
    <div *ngIf="!loading && showAddForm && canAddAccount" class="add-form-container">
      <h3>Add Bank Account</h3>
      
      <div class="form-group">
        <label for="holder-name">Account Holder Name <span class="required">*</span></label>
        <input 
          id="holder-name"
          type="text"
          [(ngModel)]="newAccount.accountHolderName"
          placeholder="Organization name as per bank"
          [disabled]="submitting" />
      </div>

      <div class="form-group">
        <label for="acc-number">Account Number <span class="required">*</span></label>
        <input 
          id="acc-number"
          type="text"
          [(ngModel)]="newAccount.accountNumber"
          placeholder="Enter account number"
          [disabled]="submitting" />
      </div>

      <div class="form-group">
        <label for="ifsc">IFSC Code <span class="required">*</span></label>
        <input 
          id="ifsc"
          type="text"
          [(ngModel)]="newAccount.ifscCode"
          placeholder="E.g. SBIN0001234"
          maxlength="11"
          [disabled]="submitting"
          style="text-transform: uppercase;" />
      </div>

      <div class="form-group">
        <label for="bank">Bank Name <span class="required">*</span></label>
        <input 
          id="bank"
          type="text"
          [(ngModel)]="newAccount.bankName"
          placeholder="E.g. State Bank of India"
          [disabled]="submitting" />
      </div>

      <div class="button-group">
        <button class="btn-submit" (click)="addBankAccount()" [disabled]="submitting">
          {{ submitting ? 'Submitting...' : 'Submit for Approval' }}
        </button>
        <button class="btn-cancel" (click)="cancelAdd()" [disabled]="submitting">Cancel</button>
      </div>
    </div>

    <!-- Empty State (No Account) -->
    <div *ngIf="!loading && bankAccounts.length === 0 && !showAddForm" class="empty-state">
      <div class="empty-icon">🏦</div>
      <h3>No Bank Account Added</h3>
      <p>Add your organization's bank account to receive salary disbursements from the bank.</p>
      <button class="btn-add" (click)="showAddForm = true">
        <span class="plus-icon">+</span> Add Bank Account
      </button>
    </div>

    <!-- Add Button (Only if REJECTED and not showing form) -->
    <button 
      *ngIf="!loading && canAddAccount && !showAddForm && bankAccounts.length > 0"
      class="btn-add-another"
      (click)="showAddForm = true">
      <span class="plus-icon">+</span> Submit New Account
    </button>

    <!-- Info Message (Cannot Add) -->
    <div *ngIf="!loading && !canAddAccount && !showAddForm" class="info-msg">
      <span class="icon">ℹ</span>
      <span *ngIf="hasPendingAccount">You have a pending bank account. Please wait for approval before adding another.</span>
      <span *ngIf="hasVerifiedAccount">You already have a verified bank account for salary disbursement.</span>
    </div>
  </div>
  `,
 styles: [`
  .bank-account-container {
    padding: 2rem;
    max-width: 900px;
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

  .error-msg {
    background: #e74c3c;
    color: white;
    padding: 0.75rem 1rem;
    border-radius: 8px;
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .error-msg .icon {
    font-size: 1.2rem;
  }

  .success-msg {
    background: #27ae60;
    color: white;
    padding: 0.75rem 1rem;
    border-radius: 8px;
    margin-bottom: 1rem;
  }

  .info-msg {
    background: #3498db;
    color: white;
    padding: 1rem 1.25rem;
    border-radius: 8px;
    margin-top: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.95rem;
  }

  .info-msg .icon {
    font-size: 1.3rem;
  }

  .account-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .account-card {
    background: #20293d;
    border-radius: 10px;
    padding: 1.5rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  }

  .account-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid #283345;
  }

  .account-header h3 {
    color: #fff;
    margin: 0;
    font-size: 1.3rem;
    font-weight: 600;
  }

  .status-badge {
    display: inline-block;
    padding: 0.4rem 0.9rem;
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

  .account-details {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-bottom: 1rem;
  }

  .detail-row {
    display: flex;
    justify-content: space-between;
  }

  .detail-row .label {
    color: #2dd7e3;
    font-weight: 500;
  }

  .detail-row .value {
    color: #fff;
    font-weight: 600;
  }

  /* ✅ NEW: Status Info Messages */
  .status-info {
    padding: 0.75rem 1rem;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.9rem;
    margin-top: 1rem;
  }

  .status-info .icon {
    font-size: 1.2rem;
  }

  .pending-info {
    background: #f39c12;
    color: #181d23;
  }

  .verified-info {
    background: #27ae60;
    color: white;
  }

  .rejected-info {
    background: #e74c3c;
    color: white;
  }

  .add-form-container {
    background: #20293d;
    padding: 2rem;
    border-radius: 10px;
    margin-top: 1.5rem;
  }

  .add-form-container h3 {
    color: #2dd7e3;
    margin: 0 0 1.5rem 0;
    font-size: 1.3rem;
  }

  .form-group {
    margin-bottom: 1.25rem;
  }

  .form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
    color: #fff;
    font-size: 0.95rem;
  }

  .required {
    color: #e74c3c;
  }

  .form-group input {
    width: 100%;
    padding: 0.75rem;
    background: #283345;
    border: 1px solid #3d4d66;
    border-radius: 8px;
    color: #fff;
    font-size: 1rem;
    transition: border-color 0.3s;
  }

  .form-group input:focus {
    outline: none;
    border-color: #2dd7e3;
  }

  .form-group input:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .form-group input::placeholder {
    color: #8395b0;
  }

  .button-group {
    display: flex;
    gap: 1rem;
    margin-top: 1.5rem;
  }

  .btn-submit,
  .btn-cancel {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 7px;
    font-weight: 600;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.3s;
  }

  .btn-submit {
    background: #2dd7e3;
    color: #181d23;
    flex: 1;
  }

  .btn-submit:hover:not(:disabled) {
    background: #26c2cf;
    transform: translateY(-2px);
  }

  .btn-submit:disabled {
    background: #8395b0;
    color: #fff;
    cursor: not-allowed;
    transform: none;
  }

  .btn-cancel {
    background: #283345;
    color: #fff;
  }

  .btn-cancel:hover:not(:disabled) {
    background: #2f3d52;
  }

  .empty-state {
    background: #20293d;
    padding: 4rem 2rem;
    border-radius: 10px;
    text-align: center;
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
    margin: 0 0 2rem 0;
  }

  .btn-add,
  .btn-add-another {
    background: #2dd7e3;
    color: #181d23;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 7px;
    font-weight: 600;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.3s;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .btn-add:hover,
  .btn-add-another:hover {
    background: #26c2cf;
    transform: translateY(-2px);
  }

  .btn-add-another {
    margin-top: 1rem;
  }

  .plus-icon {
    font-size: 1.2rem;
    font-weight: bold;
  }

  @media (max-width: 768px) {
    .bank-account-container {
      padding: 1rem;
    }

    .button-group {
      flex-direction: column;
    }

    .detail-row {
      flex-direction: column;
      gap: 0.25rem;
    }
  }
`]

})
export class OrgBankAccountComponent implements OnInit {
  @Input() orgId!: number;

  bankAccounts: BankAccountDTO[] = [];
  showAddForm = false;
  loading = false;
  submitting = false;
  errorMessage = '';
  successMessage = '';

  // ✅ NEW: Track if organization can add account
  canAddAccount = false;
  hasPendingAccount = false;
  hasVerifiedAccount = false;

  newAccount: BankAccountDTO = {
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    bankName: '',
    verified: false,
    kycStatus: 'PENDING'
  };

  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadBankAccounts();
  }

  loadBankAccounts() {
    this.loading = true;
    this.errorMessage = '';

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<BankAccountDTO[]>(`${this.baseUrl}/bank-accounts/organization/${this.orgId}`, { headers })
      .subscribe({
        next: (accounts) => {
          this.bankAccounts = accounts;
          
          // ✅ NEW: Check account status
          this.hasPendingAccount = accounts.some(acc => acc.kycStatus === 'PENDING');
          this.hasVerifiedAccount = accounts.some(acc => acc.kycStatus === 'VERIFIED');
          
          // ✅ Can only add if: No accounts OR all accounts are REJECTED
          this.canAddAccount = accounts.length === 0 || 
                               accounts.every(acc => acc.kycStatus === 'REJECTED');
          
          this.loading = false;
        },
        error: (err) => {
          this.errorMessage = 'Failed to load bank accounts: ' + (err.error?.message || err.message);
          this.loading = false;
        }
      });
  }

  addBankAccount() {
    // Validation
    if (!this.newAccount.accountHolderName.trim()) {
      this.errorMessage = 'Please provide account holder name';
      return;
    }
    if (!this.newAccount.accountNumber.trim()) {
      this.errorMessage = 'Please provide account number';
      return;
    }
    if (!this.newAccount.ifscCode.trim()) {
      this.errorMessage = 'Please provide IFSC code';
      return;
    }
    if (!this.newAccount.bankName.trim()) {
      this.errorMessage = 'Please provide bank name';
      return;
    }

    // IFSC validation
    const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!ifscPattern.test(this.newAccount.ifscCode.toUpperCase())) {
      this.errorMessage = 'Invalid IFSC code format (e.g., SBIN0001234)';
      return;
    }

    this.submitting = true;
    this.errorMessage = '';

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const payload = {
      ...this.newAccount,
      ifscCode: this.newAccount.ifscCode.toUpperCase()
    };

    this.http.post<BankAccountDTO>(`${this.baseUrl}/bank-accounts/organization/${this.orgId}`, payload, { headers })
      .subscribe({
        next: (account) => {
          this.successMessage = '✓ Bank account submitted successfully! Awaiting bank admin verification.';
          this.submitting = false;
          this.showAddForm = false;
          this.resetForm();
          this.loadBankAccounts();
          
          setTimeout(() => {
            this.successMessage = '';
          }, 5000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to add bank account';
          this.submitting = false;
        }
      });
  }

  cancelAdd() {
    this.showAddForm = false;
    this.resetForm();
    this.errorMessage = '';
  }

  resetForm() {
    this.newAccount = {
      accountHolderName: '',
      accountNumber: '',
      ifscCode: '',
      bankName: '',
      verified: false,
      kycStatus: 'PENDING'
    };
  }
}
