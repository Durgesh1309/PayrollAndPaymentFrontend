import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Vendor, VendorUpdateRequest } from '../models/vendor';
import { VendorService } from '../Services/vendor-service';
import { AddVendorComponent } from '../add-vendor-component/add-vendor-component';


@Component({
  selector: 'app-vendor-list',
  standalone: true,
  imports: [CommonModule, FormsModule, AddVendorComponent],
  templateUrl: './vendor-list-component.html',
  styleUrl: './vendor-list-component.css'
})
export class VendorListComponent implements OnInit {

  vendors: Vendor[] = [];
  filteredVendors: Vendor[] = [];
  searchTerm: string = '';
  selectedStatus: string = 'ALL';
  selectedKycStatus: string = 'ALL';
  loading: boolean = false;
  organizationId: number = 1; // Get from JWT or localStorage

  // Modal control
  showAddVendorModal: boolean = false;
  vendorToEdit?: Vendor;

  // Stats
  stats = {
    total: 0,
    active: 0,
    kycPending: 0,
    kycVerified: 0
  };

  constructor(private vendorService: VendorService) {}

  ngOnInit(): void {
    this.loadOrganizationId();
    this.loadVendors();
  }

  loadOrganizationId(): void {
    // Extract from JWT token or localStorage
    const orgId = localStorage.getItem('organizationId');
    if (orgId) {
      this.organizationId = parseInt(orgId);
    }
  }

  loadVendors(): void {
    this.loading = true;
    this.vendorService.getVendors(this.organizationId).subscribe({
      next: (data) => {
        this.vendors = data;
        this.filteredVendors = data;
        this.calculateStats();
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load vendors:', err);
        this.loading = false;
        alert('Failed to load vendors. Please try again.');
      }
    });
  }

  calculateStats(): void {
    this.stats.total = this.vendors.length;
    this.stats.active = this.vendors.filter(v => v.status === 'ACTIVE').length;
    this.stats.kycPending = this.vendors.filter(v => v.kycStatus === 'PENDING').length;
    this.stats.kycVerified = this.vendors.filter(v => v.kycStatus === 'VERIFIED').length;
  }

  applyFilters(): void {
    this.filteredVendors = this.vendors.filter(vendor => {
      const matchesSearch = !this.searchTerm || 
        vendor.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (vendor.contactEmail && vendor.contactEmail.toLowerCase().includes(this.searchTerm.toLowerCase()));

      const matchesStatus = this.selectedStatus === 'ALL' || vendor.status === this.selectedStatus;
      const matchesKyc = this.selectedKycStatus === 'ALL' || vendor.kycStatus === this.selectedKycStatus;

      return matchesSearch && matchesStatus && matchesKyc;
    });
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onStatusFilterChange(): void {
    this.applyFilters();
  }

  onKycFilterChange(): void {
    this.applyFilters();
  }

  getStatusBadgeClass(status: string): string {
    return status === 'ACTIVE' ? 'badge-success' : 'badge-secondary';
  }

  getKycBadgeClass(kycStatus: string): string {
    switch (kycStatus) {
      case 'VERIFIED': return 'badge-success';
      case 'PENDING': return 'badge-warning';
      case 'REJECTED': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  navigateToAddVendor(): void {
    this.vendorToEdit = undefined;
    this.showAddVendorModal = true;
  }

  editVendor(vendor: Vendor): void {
    this.vendorToEdit = vendor;
    this.showAddVendorModal = true;
  }

  deleteVendor(vendor: Vendor): void {
    if (!confirm(`Are you sure you want to delete vendor "${vendor.name}"?`)) {
      return;
    }

    this.vendorService.deleteVendor(this.organizationId, vendor.id).subscribe({
      next: () => {
        alert('Vendor deleted successfully');
        this.loadVendors(); // Refresh list
      },
      error: (err) => {
        console.error('Failed to delete vendor:', err);
        alert('Failed to delete vendor. Please try again.');
      }
    });
  }

  toggleVendorStatus(vendor: Vendor): void {
    const newStatus: 'ACTIVE' | 'INACTIVE' = vendor.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    
    const updateRequest: VendorUpdateRequest = {
      name: vendor.name,
      contactEmail: vendor.contactEmail,
      contactPhone: vendor.contactPhone,
      accountHolderName: vendor.accountHolderName,
      accountNumber: vendor.accountNumber,
      ifscCode: vendor.ifscCode,
      bankName: vendor.bankName,
      documentRefs: vendor.documentRefs,
      status: newStatus
    };

    this.vendorService.updateVendor(this.organizationId, vendor.id, updateRequest).subscribe({
      next: () => {
        alert(`Vendor status changed to ${newStatus}`);
        this.loadVendors();
      },
      error: (err) => {
        console.error('Failed to update vendor status:', err);
        alert('Failed to update vendor status. Please try again.');
      }
    });
  }

  // Modal event handlers
  onVendorSaved(): void {
    this.showAddVendorModal = false;
    this.vendorToEdit = undefined;
    this.loadVendors(); // Refresh the vendor list
  }

  onVendorCancelled(): void {
    this.showAddVendorModal = false;
    this.vendorToEdit = undefined;
  }
}
