import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VendorService } from '../Services/vendor-service';
import { PaymentBatchResponse, ExecutionSummary } from '../models/vendor';

@Component({
  selector: 'app-bank-vendor-payment-review',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bank-vendor-payment-review-component.html',
  styleUrl: './bank-vendor-payment-review-component.css'
})
export class BankVendorPaymentReviewComponent implements OnInit {

  batches: PaymentBatchResponse[] = [];
  selectedBatch?: PaymentBatchResponse;
  loading: boolean = false;
  
  // Review modal
  showReviewModal: boolean = false;
  reviewAction: 'approve' | 'reject' = 'approve';
  rejectionReason: string = '';

  // Execution modal
  showExecutionModal: boolean = false;
  executionSummary?: ExecutionSummary;

  constructor(private vendorService: VendorService) {}

  ngOnInit(): void {
    this.loadPendingBatches();
  }

  loadPendingBatches(): void {
    this.loading = true;
    this.vendorService.getPendingPaymentBatches().subscribe({
      next: (data: PaymentBatchResponse[]) => {
        this.batches = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Failed to load pending batches:', err);
        this.loading = false;
        alert('Failed to load pending batches. Please try again.');
      }
    });
  }

  openReviewModal(batch: PaymentBatchResponse): void {
    this.selectedBatch = batch;
    this.reviewAction = 'approve';
    this.rejectionReason = '';
    this.showReviewModal = true;
  }

  closeReviewModal(): void {
    this.showReviewModal = false;
    this.selectedBatch = undefined;
    this.rejectionReason = '';
  }

  submitReview(): void {
    if (!this.selectedBatch) return;

    if (this.reviewAction === 'reject' && !this.rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    // ✅ FIXED: Use batchId instead of id
    const approval = {
      batchId: this.selectedBatch.batchId,  // ✅ Changed from 'id' to 'batchId'
      approve: this.reviewAction === 'approve',
      rejectionReason: this.reviewAction === 'reject' ? this.rejectionReason : undefined
    };

    this.loading = true;

    this.vendorService.reviewPaymentBatch(approval).subscribe({
      next: (response: string) => {
        alert(response);
        this.closeReviewModal();
        this.loadPendingBatches();
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Failed to review batch:', err);
        this.loading = false;
        alert('Failed to review batch. Please try again.');
      }
    });
  }

  executePayment(batch: PaymentBatchResponse): void {
    // ✅ FIXED: Use batchId instead of id
    if (!confirm(`Are you sure you want to execute payment batch #${batch.batchId}?\n\nTotal Amount: ₹${batch.totalAmount}\nVendors: ${batch.totalLines}`)) {
      return;
    }

    this.loading = true;

    // ✅ FIXED: Use batchId instead of id
    this.vendorService.executePaymentBatch(batch.batchId).subscribe({
      next: (summary: ExecutionSummary) => {
        this.executionSummary = summary;
        this.showExecutionModal = true;
        this.loadPendingBatches();
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Failed to execute payment:', err);
        this.loading = false;
        alert('Failed to execute payment. Please try again.');
      }
    });
  }

  closeExecutionModal(): void {
    this.showExecutionModal = false;
    this.executionSummary = undefined;
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'badge-warning';
      case 'APPROVED': return 'badge-success';
      case 'REJECTED': return 'badge-danger';
      case 'EXECUTED': return 'badge-info';
      default: return 'badge-secondary';
    }
  }
}
