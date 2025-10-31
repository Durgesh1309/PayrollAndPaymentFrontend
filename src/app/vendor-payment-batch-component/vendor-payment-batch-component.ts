import { Component, Input, OnInit } from '@angular/core';
import { PaymentBatchCreateRequest, PaymentLineRequest, Vendor } from '../models/vendor';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { VendorService } from '../Services/vendor-service';

@Component({
  selector: 'app-vendor-payment-batch',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vendor-payment-batch-component.html',
  styleUrl: './vendor-payment-batch-component.css'
})
export class VendorPaymentBatchComponent implements OnInit{

  @Input() orgId!: number;

  vendors: Vendor[] = [];
  selectedVendors: Set<number> = new Set();
  paymentAmounts: Map<number, number> = new Map();
  paymentDescriptions: Map<number, string> = new Map();
  
  batchDescription: string = '';
  scheduledDate: string = '';
  
  loading: boolean = false;
  searchTerm: string = '';
  filteredVendors: Vendor[] = [];

  constructor(private vendorService: VendorService) {}

  ngOnInit(): void {
    this.loadVendors();
    this.setDefaultScheduledDate();
  }

  setDefaultScheduledDate(): void {
    const today = new Date();
    this.scheduledDate = today.toISOString().split('T')[0];
  }

  loadVendors(): void {
    this.loading = true;
    this.vendorService.getVendors(this.orgId).subscribe({
      next: (data) => {
        // Only show ACTIVE vendors with VERIFIED KYC
        this.vendors = data.filter(v => 
          v.status === 'ACTIVE' && v.kycStatus === 'VERIFIED'
        );
        this.filteredVendors = this.vendors;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load vendors:', err);
        this.loading = false;
        alert('Failed to load vendors. Please try again.');
      }
    });
  }

  onSearchChange(): void {
    if (!this.searchTerm) {
      this.filteredVendors = this.vendors;
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredVendors = this.vendors.filter(v =>
      v.name.toLowerCase().includes(term) ||
      (v.contactEmail && v.contactEmail.toLowerCase().includes(term))
    );
  }

  toggleVendorSelection(vendorId: number): void {
    if (this.selectedVendors.has(vendorId)) {
      this.selectedVendors.delete(vendorId);
      this.paymentAmounts.delete(vendorId);
      this.paymentDescriptions.delete(vendorId);
    } else {
      this.selectedVendors.add(vendorId);
    }
  }

  isVendorSelected(vendorId: number): boolean {
    return this.selectedVendors.has(vendorId);
  }

  updatePaymentAmount(vendorId: number, amount: string): void {
    const numAmount = parseFloat(amount);
    if (!isNaN(numAmount) && numAmount > 0) {
      this.paymentAmounts.set(vendorId, numAmount);
    } else {
      this.paymentAmounts.delete(vendorId);
    }
  }

  updatePaymentDescription(vendorId: number, description: string): void {
    this.paymentDescriptions.set(vendorId, description);
  }

  getPaymentAmount(vendorId: number): number {
    return this.paymentAmounts.get(vendorId) || 0;
  }

  getPaymentDescription(vendorId: number): string {
    return this.paymentDescriptions.get(vendorId) || '';
  }

  getTotalAmount(): number {
    let total = 0;
    this.paymentAmounts.forEach(amount => total += amount);
    return total;
  }

  getSelectedCount(): number {
    return this.selectedVendors.size;
  }

  validateBatch(): boolean {
    if (this.selectedVendors.size === 0) {
      alert('Please select at least one vendor');
      return false;
    }

    // Check if all selected vendors have amounts
    for (const vendorId of this.selectedVendors) {
      const amount = this.paymentAmounts.get(vendorId);
      if (!amount || amount <= 0) {
        const vendor = this.vendors.find(v => v.id === vendorId);
        alert(`Please enter a valid amount for ${vendor?.name}`);
        return false;
      }
    }

    if (!this.scheduledDate) {
      alert('Please select a scheduled date');
      return false;
    }

    return true;
  }

  createPaymentBatch(): void {
    if (!this.validateBatch()) {
      return;
    }

    const lines: PaymentLineRequest[] = [];
    
    this.selectedVendors.forEach(vendorId => {
      const amount = this.paymentAmounts.get(vendorId) || 0;
      const description = this.paymentDescriptions.get(vendorId) || '';
      
      lines.push({
        vendorId: vendorId,
        amount: amount,
        description: description
      });
    });

   const request: PaymentBatchCreateRequest = {
  description: this.batchDescription,
  paymentDate: this.scheduledDate,  // ✅ Changed to 'paymentDate'
  lines: lines
};

    this.loading = true;

    this.vendorService.createPaymentBatch(this.orgId, request).subscribe({
      next: (response) => {
        alert(`Payment batch created successfully!\nBatch ID: ${response.batchId}\nTotal Amount: ₹${response.totalAmount}`);
        this.resetForm();
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to create payment batch:', err);
        this.loading = false;
        alert('Failed to create payment batch. Please try again.');
      }
    });
  }

  resetForm(): void {
    this.selectedVendors.clear();
    this.paymentAmounts.clear();
    this.paymentDescriptions.clear();
    this.batchDescription = '';
    this.setDefaultScheduledDate();
  }

  selectAll(): void {
    this.filteredVendors.forEach(v => this.selectedVendors.add(v.id));
  }

  deselectAll(): void {
    this.selectedVendors.clear();
    this.paymentAmounts.clear();
    this.paymentDescriptions.clear();
  }
}
