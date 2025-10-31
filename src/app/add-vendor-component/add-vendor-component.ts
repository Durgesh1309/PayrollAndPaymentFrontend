import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Vendor, VendorCreateRequest, VendorUpdateRequest } from '../models/vendor';
import { VendorService } from '../Services/vendor-service';


@Component({
  selector: 'app-add-vendor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-vendor-component.html',
  styleUrl: './add-vendor-component.css'
})
export class AddVendorComponent implements OnInit {

  @Input() vendor?: Vendor; // If provided, edit mode
  @Input() organizationId!: number;
  @Output() onSaved = new EventEmitter<void>();
  @Output() onCancelled = new EventEmitter<void>();

  // Form model
  formData = {
    name: '',
    contactEmail: '',
    contactPhone: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    bankName: '',
    documentRefs: ''
  };

  isEditMode: boolean = false;
  loading: boolean = false;
  errors: any = {};

  constructor(private vendorService: VendorService) {}

  ngOnInit(): void {
    if (this.vendor) {
      this.isEditMode = true;
      this.loadVendorData();
    }
  }

  loadVendorData(): void {
    if (!this.vendor) return;

    this.formData = {
      name: this.vendor.name,
      contactEmail: this.vendor.contactEmail || '',
      contactPhone: this.vendor.contactPhone || '',
      accountHolderName: this.vendor.accountHolderName || '',
      accountNumber: this.vendor.accountNumber || '',
      ifscCode: this.vendor.ifscCode || '',
      bankName: this.vendor.bankName || '',
      documentRefs: this.vendor.documentRefs || ''
    };
  }

  validateForm(): boolean {
    this.errors = {};

    // Vendor name is required
    if (!this.formData.name || this.formData.name.trim() === '') {
      this.errors.name = 'Vendor name is required';
    }

    // Email validation (if provided)
    if (this.formData.contactEmail && !this.isValidEmail(this.formData.contactEmail)) {
      this.errors.contactEmail = 'Invalid email format';
    }

    // Phone validation (if provided)
    if (this.formData.contactPhone && !this.isValidPhone(this.formData.contactPhone)) {
      this.errors.contactPhone = 'Invalid phone number (10 digits)';
    }

    // IFSC validation (if provided)
    if (this.formData.ifscCode && !this.isValidIfsc(this.formData.ifscCode)) {
      this.errors.ifscCode = 'Invalid IFSC code format';
    }

    return Object.keys(this.errors).length === 0;
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isValidPhone(phone: string): boolean {
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  }

  isValidIfsc(ifsc: string): boolean {
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    return ifscRegex.test(ifsc);
  }

  onSubmit(): void {
    if (!this.validateForm()) {
      return;
    }

    this.loading = true;

    if (this.isEditMode && this.vendor) {
      this.updateVendor();
    } else {
      this.createVendor();
    }
  }

  createVendor(): void {
    const request: VendorCreateRequest = {
      name: this.formData.name.trim(),
      contactEmail: this.formData.contactEmail.trim() || undefined,
      contactPhone: this.formData.contactPhone.trim() || undefined,
      accountHolderName: this.formData.accountHolderName.trim() || undefined,
      accountNumber: this.formData.accountNumber.trim() || undefined,
      ifscCode: this.formData.ifscCode.trim() || undefined,
      bankName: this.formData.bankName.trim() || undefined,
      documentRefs: this.formData.documentRefs.trim() || undefined
    };

    this.vendorService.createVendor(this.organizationId, request).subscribe({
      next: () => {
        alert('Vendor created successfully!');
        this.loading = false;
        this.onSaved.emit();
      },
      error: (err) => {
        console.error('Failed to create vendor:', err);
        alert('Failed to create vendor. Please try again.');
        this.loading = false;
      }
    });
  }

  updateVendor(): void {
    if (!this.vendor) return;

    const request: VendorUpdateRequest = {
      name: this.formData.name.trim(),
      contactEmail: this.formData.contactEmail.trim() || undefined,
      contactPhone: this.formData.contactPhone.trim() || undefined,
      accountHolderName: this.formData.accountHolderName.trim() || undefined,
      accountNumber: this.formData.accountNumber.trim() || undefined,
      ifscCode: this.formData.ifscCode.trim() || undefined,
      bankName: this.formData.bankName.trim() || undefined,
      documentRefs: this.formData.documentRefs.trim() || undefined
    };

    this.vendorService.updateVendor(this.organizationId, this.vendor.id, request).subscribe({
      next: () => {
        alert('Vendor updated successfully!');
        this.loading = false;
        this.onSaved.emit();
      },
      error: (err) => {
        console.error('Failed to update vendor:', err);
        alert('Failed to update vendor. Please try again.');
        this.loading = false;
      }
    });
  }

  cancel(): void {
    this.onCancelled.emit();
  }

  resetForm(): void {
    this.formData = {
      name: '',
      contactEmail: '',
      contactPhone: '',
      accountHolderName: '',
      accountNumber: '',
      ifscCode: '',
      bankName: '',
      documentRefs: ''
    };
    this.errors = {};
  }
}
