import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Vendor } from '../models/vendor';
import { VendorService } from '../Services/vendor-service';

@Component({
  selector: 'app-vendor-kyc-review',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vendor-kyc-review-component.html',
  styleUrl: './vendor-kyc-review-component.css'
})
export class VendorKycReviewComponent implements OnInit {

  vendors: Vendor[] = [];
  filteredVendors: Vendor[] = [];
  selectedFilter: string = 'PENDING';
  loading: boolean = false;
  
  selectedVendor?: Vendor;
  showReviewModal: boolean = false;
  reviewAction: 'VERIFIED' | 'REJECTED' = 'VERIFIED';
  rejectionReason: string = '';

  stats = {
    pending: 0,
    verified: 0,
    rejected: 0
  };

  constructor(
    private vendorService: VendorService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadVendors();
  }

  loadVendors(): void {
    this.loading = true;
    
    // ✅ FIXED: Call the correct Bank Admin endpoint
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    
    this.http.get<Vendor[]>('http://localhost:8080/api/bank-admin/vendors/all', { headers })
      .subscribe({
        next: (data: Vendor[]) => {
          this.vendors = data;
          this.applyFilter();
          this.calculateStats();
          this.loading = false;
        },
        error: (err: any) => {
          console.error('Failed to load vendors:', err);
          this.loading = false;
          alert('Failed to load vendors. Please try again.');
        }
      });
  }

  calculateStats(): void {
    this.stats.pending = this.vendors.filter(v => v.kycStatus === 'PENDING').length;
    this.stats.verified = this.vendors.filter(v => v.kycStatus === 'VERIFIED').length;
    this.stats.rejected = this.vendors.filter(v => v.kycStatus === 'REJECTED').length;
  }

  applyFilter(): void {
    if (this.selectedFilter === 'ALL') {
      this.filteredVendors = this.vendors;
    } else {
      this.filteredVendors = this.vendors.filter(v => v.kycStatus === this.selectedFilter);
    }
  }

  onFilterChange(): void {
    this.applyFilter();
  }

  getKycBadgeClass(kycStatus: string): string {
    switch (kycStatus) {
      case 'VERIFIED': return 'badge-success';
      case 'PENDING': return 'badge-warning';
      case 'REJECTED': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  openReviewModal(vendor: Vendor): void {
    this.selectedVendor = vendor;
    this.reviewAction = 'VERIFIED';
    this.rejectionReason = '';
    this.showReviewModal = true;
  }

  closeReviewModal(): void {
    this.showReviewModal = false;
    this.selectedVendor = undefined;
    this.rejectionReason = '';
  }

  submitReview(): void {
    if (!this.selectedVendor) return;

    if (this.reviewAction === 'REJECTED' && !this.rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    const kycUpdate = {
      status: this.reviewAction,
      reason: this.reviewAction === 'REJECTED' ? this.rejectionReason : undefined
    };

    this.vendorService.updateVendorKyc(this.selectedVendor.id, kycUpdate).subscribe({
      next: () => {
        alert(`Vendor KYC ${this.reviewAction.toLowerCase()} successfully!`);
        this.closeReviewModal();
        this.loadVendors(); // Refresh list
      },
      error: (err: any) => {
        console.error('Failed to update vendor KYC:', err);
        alert('Failed to update vendor KYC. Please try again.');
      }
    });
  }
}
