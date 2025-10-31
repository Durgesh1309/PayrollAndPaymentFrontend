import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface OrgBankAccountDTO {
  id: number;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  verified: boolean;
  kycStatus: string;
  organizationName?: string;
}

@Component({
  selector: 'app-admin-org-bank-kyc-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-backdrop" (click)="cancel()">
      <div class="modal-panel" (click)="$event.stopPropagation()">
        <h3>Review Organization Bank Account</h3>
        
        <div class="org-info">
          <div class="info-label">Organization:</div>
          <div class="info-value org-name">{{ bankAccount.organizationName || 'N/A' }}</div>
        </div>

        <div class="account-info">
          <div class="info-row">
            <span class="info-label">Account Holder:</span>
            <span class="info-value">{{ bankAccount.accountHolderName }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Account Number:</span>
            <span class="info-value">{{ bankAccount.accountNumber }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">IFSC Code:</span>
            <span class="info-value">{{ bankAccount.ifscCode }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Bank Name:</span>
            <span class="info-value">{{ bankAccount.bankName }}</span>
          </div>
        </div>

        <div class="radio-group">
          <label class="radio-label" [class.selected]="approve === true">
            <input type="radio" name="decision" [(ngModel)]="approve" [value]="true" />
            <span class="radio-text">Approve</span>
          </label>
          <label class="radio-label" [class.selected]="approve === false">
            <input type="radio" name="decision" [(ngModel)]="approve" [value]="false" />
            <span class="radio-text">Reject</span>
          </label>
        </div>

        <div *ngIf="!approve" class="rejection-area">
          <label for="rejection-reason">Rejection Reason</label>
          <textarea 
            id="rejection-reason"
            placeholder="Please provide a reason for rejection..." 
            [(ngModel)]="rejectionReason"
            rows="4"></textarea>
        </div>

        <div *ngIf="errorMessage" class="error-msg">
          <span class="icon">⚠</span> {{ errorMessage }}
        </div>

        <div *ngIf="successMessage" class="success-msg">
          {{ successMessage }}
        </div>

        <div class="button-group">
          <button class="btn-submit" (click)="submit()" [disabled]="submitting || (!approve && !rejectionReason)">
            {{ submitting ? 'Submitting...' : 'Submit' }}
          </button>
          <button class="btn-cancel" (click)="cancel()" [disabled]="submitting">Cancel</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.75);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .modal-panel {
      background: #20293d;
      padding: 2rem;
      border-radius: 12px;
      max-width: 550px;
      width: 90%;
      color: #fff;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
    }

    h3 {
      margin: 0 0 1.5rem 0;
      color: #2dd7e3;
      font-size: 1.4rem;
      font-weight: 600;
    }

    .org-info {
      background: #283345;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .org-info .info-label {
      color: #8395b0;
      font-size: 0.9rem;
    }

    .org-name {
      color: #2dd7e3;
      font-size: 1.2rem;
      font-weight: 600;
    }

    .account-info {
      background: #283345;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 0.5rem 0;
      border-bottom: 1px solid #3d4d66;
    }

    .info-row:last-child {
      border-bottom: none;
    }

    .info-label {
      color: #2dd7e3;
      font-weight: 500;
    }

    .info-value {
      color: #fff;
      font-weight: 600;
    }

    .radio-group {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .radio-label {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      background: #283345;
      border: 2px solid transparent;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s;
    }

    .radio-label:hover {
      background: #2f3d52;
    }

    .radio-label.selected {
      background: #2dd7e3;
      border-color: #2dd7e3;
      color: #181d23;
    }

    .radio-label input[type="radio"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
    }

    .radio-text {
      font-weight: 600;
      font-size: 1rem;
    }

    .rejection-area {
      margin-bottom: 1.5rem;
    }

    .rejection-area label {
      display: block;
      margin-bottom: 0.5rem;
      color: #2dd7e3;
      font-weight: 500;
    }

    textarea {
      width: 100%;
      padding: 0.75rem;
      background: #283345;
      border: 1px solid #3d4d66;
      border-radius: 8px;
      color: #fff;
      font-size: 1rem;
      font-family: inherit;
      resize: vertical;
    }

    textarea:focus {
      outline: none;
      border-color: #2dd7e3;
    }

    textarea::placeholder {
      color: #8395b0;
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

    .button-group {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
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
  `]
})
export class AdminOrgBankKycModalComponent {
  @Input() bankAccount!: OrgBankAccountDTO;
  @Output() close = new EventEmitter<void>();

  approve = true;
  rejectionReason = '';
  submitting = false;
  errorMessage = '';
  successMessage = '';

  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  submit() {
    if (!this.approve && !this.rejectionReason.trim()) {
      this.errorMessage = 'Please provide a rejection reason';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.submitting = true;

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const url = `${this.baseUrl}/bank-accounts/${this.bankAccount.id}/kyc-approval?approve=${this.approve}${!this.approve && this.rejectionReason ? '&rejectionReason=' + encodeURIComponent(this.rejectionReason) : ''}`;

    this.http.post(url, {}, { headers, responseType: 'text' })
      .subscribe({
        next: () => {
          this.successMessage = '✓ Organization bank account KYC reviewed successfully!';
          this.submitting = false;
          setTimeout(() => this.close.emit(), 1500);
        },
        error: (err) => {
          this.errorMessage = 'Failed to submit review: ' + (err.error?.message || err.message || 'Unknown error');
          this.submitting = false;
        }
      });
  }

  cancel() {
    this.close.emit();
  }
}
