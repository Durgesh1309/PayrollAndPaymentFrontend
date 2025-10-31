import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
interface PayrollBatch {
  batchId: number;
  organizationId: number;
  organizationName?: string;
  salaryMonth: string;
  totalAmount: number;
  status: string;
  lines: PayrollLine[];
  expanded?: boolean;
}

interface PayrollLine {
  lineId: number;
  employeeId: number;
  employeeName: string;
  amount: number;
  status: string;
}

@Component({
  selector: 'app-bank-payroll-batch-review',
  standalone:true,
  imports: [CommonModule,FormsModule],
  templateUrl: './bank-payroll-batch-review.component.html',
  styleUrl: './bank-payroll-batch-review.component.css'
})
export class BankPayrollBatchReviewComponent implements OnInit {
@Output() batchReviewed = new EventEmitter<void>();

  batches: PayrollBatch[] = [];
  loading: boolean = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  rejectionReason: string = '';
  selectedBatchForReview: PayrollBatch | null = null;
  showRejectModal: boolean = false;

  backendBaseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchPendingBatches();
  }

  fetchPendingBatches(): void {
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.loading = true;
    this.errorMessage = null;

    this.http.get<PayrollBatch[]>(`${this.backendBaseUrl}/api/bank-admin/payroll/batches/pending`, { headers })
      .subscribe({
        next: (batches) => {
          this.batches = batches.map(batch => ({
            ...batch,
            expanded: false
          }));
          this.loading = false;
        },
        error: (err) => {
          console.error('Failed to fetch pending batches', err);
          this.errorMessage = 'Failed to load pending payroll batches';
          this.loading = false;
        }
      });
  }

  toggleBatchDetails(batch: PayrollBatch): void {
    batch.expanded = !batch.expanded;
  }

  approveBatch(batch: PayrollBatch): void {
    if (!confirm(`Approve payroll batch for ${batch.organizationName || 'Organization'} - ₹${batch.totalAmount}?`)) {
      return;
    }

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const payload = {
      batchId: batch.batchId,
      approve: true,
      rejectionReason: null,
      reviewer: 'bank-admin' // Will be set by backend
    };

    this.loading = true;
    this.errorMessage = null;
    this.successMessage = null;

    this.http.post(`${this.backendBaseUrl}/api/bank-admin/payroll/batches/review`, payload, { headers, responseType: 'text' })
      .subscribe({
        next: (response) => {
          this.successMessage = `Payroll batch approved successfully!`;
          this.loading = false;
          this.batchReviewed.emit();
          this.fetchPendingBatches(); // Refresh list
        },
        error: (err) => {
          console.error('Failed to approve batch', err);
          this.errorMessage = err.error || 'Failed to approve payroll batch';
          this.loading = false;
        }
      });
  }

  openRejectModal(batch: PayrollBatch): void {
    this.selectedBatchForReview = batch;
    this.rejectionReason = '';
    this.showRejectModal = true;
  }

  closeRejectModal(): void {
    this.showRejectModal = false;
    this.selectedBatchForReview = null;
    this.rejectionReason = '';
  }

  rejectBatch(): void {
    if (!this.selectedBatchForReview) return;

    if (!this.rejectionReason || this.rejectionReason.trim().length < 10) {
      alert('Please provide a detailed rejection reason (minimum 10 characters)');
      return;
    }

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const payload = {
      batchId: this.selectedBatchForReview.batchId,
      approve: false,
      rejectionReason: this.rejectionReason.trim(),
      reviewer: 'bank-admin'
    };

    this.loading = true;
    this.errorMessage = null;
    this.successMessage = null;

    this.http.post(`${this.backendBaseUrl}/api/bank-admin/payroll/batches/review`, payload, { headers, responseType: 'text' })
      .subscribe({
        next: (response) => {
          this.successMessage = `Payroll batch rejected successfully`;
          this.loading = false;
          this.closeRejectModal();
          this.batchReviewed.emit();
          this.fetchPendingBatches(); // Refresh list
        },
        error: (err) => {
          console.error('Failed to reject batch', err);
          this.errorMessage = err.error || 'Failed to reject payroll batch';
          this.loading = false;
        }
      });
  }

  formatMonth(monthStr: string): string {
    try {
      const date = new Date(monthStr);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    } catch {
      return monthStr;
    }
  }
}
