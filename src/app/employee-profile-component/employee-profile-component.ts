import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-employee-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-profile-component.html',
  styleUrls: ['./employee-profile-component.css']
})
export class EmployeeProfileComponent implements OnInit {
  @Input() employee: any;

  isEditMode = false;
  isSaving = false;
  
  // Editable fields
  editForm = {
    phone: '',
    altEmail: '',
    address: ''
  };

  // Original values for cancel
  originalValues = {
    phone: '',
    altEmail: '',
    address: ''
  };

  // Validation errors
  errors: any = {};

  // Toast
  showToast = false;
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  backendUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    if (this.employee) {
      this.initializeForm();
    }
  }

  ngOnChanges(): void {
    if (this.employee) {
      this.initializeForm();
    }
  }

  initializeForm(): void {
    this.editForm = {
      phone: this.employee.phone || '',
      altEmail: this.employee.altEmail || '',
      address: this.employee.address || ''
    };
    
    this.originalValues = { ...this.editForm };
  }

  enableEditMode(): void {
    this.isEditMode = true;
    this.errors = {};
  }

  cancelEdit(): void {
    this.editForm = { ...this.originalValues };
    this.isEditMode = false;
    this.errors = {};
  }

  validateForm(): boolean {
    this.errors = {};
    let isValid = true;

    // Phone validation (optional but must be valid if provided)
    if (this.editForm.phone) {
      const phoneRegex = /^\+?[0-9]{7,15}$/;
      if (!phoneRegex.test(this.editForm.phone)) {
        this.errors.phone = 'Invalid phone number format';
        isValid = false;
      }
    }

    // Email validation (optional but must be valid if provided)
    if (this.editForm.altEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(this.editForm.altEmail)) {
        this.errors.altEmail = 'Invalid email format';
        isValid = false;
      }
    }

    // Address length validation
    if (this.editForm.address && this.editForm.address.length > 255) {
      this.errors.address = 'Address cannot exceed 255 characters';
      isValid = false;
    }

    return isValid;
  }

  saveProfile(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isSaving = true;

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const payload = {
      phone: this.editForm.phone || null,
      altEmail: this.editForm.altEmail || null,
      address: this.editForm.address || null
    };

    this.http.patch(
      `${this.backendUrl}/api/organization/${this.employee.organizationId}/employees/${this.employee.id}/profile`,
      payload,
      { headers }
    ).subscribe({
      next: () => {
        // Update employee object
        this.employee.phone = this.editForm.phone;
        this.employee.altEmail = this.editForm.altEmail;
        this.employee.address = this.editForm.address;
        
        // Update original values
        this.originalValues = { ...this.editForm };
        
        this.isEditMode = false;
        this.isSaving = false;
        this.showToastMessage('✓ Profile updated successfully', 'success');
      },
      error: (error) => {
        console.error('Failed to update profile:', error);
        const errorMessage = error.error?.message || 'Failed to update profile';
        this.showToastMessage(errorMessage, 'error');
        this.isSaving = false;
      }
    });
  }

  showToastMessage(message: string, type: 'success' | 'error'): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;

    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

  maskAccountNumber(accountNumber: string): string {
    if (!accountNumber || accountNumber.length < 4) return '****';
    return '****' + accountNumber.slice(-4);
  }
}
