import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../Services/employee-service';

@Component({
  selector: 'app-kyc-document-upload-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './kyc-document-upload-component.html',
  styleUrls: ['./kyc-document-upload-component.css']
})
export class KycDocumentUploadComponent {
  @Input() employeeId!: number;
  @Input() orgId!: number;
  @Output() close = new EventEmitter<void>();

  selectedFile?: File;
  documentName: string = '';
  uploading = false;
  errorMessage = '';
  successMessage = '';
  
  bankAccountNumber: string = '';
  bankIfsc: string = '';
  accountHolderName: string = '';
  bankName: string = '';

  constructor(private employeeService: EmployeeService) {}

  onFileSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type and size
      const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!validTypes.includes(file.type)) {
        this.errorMessage = 'Please select a PDF, JPG, or PNG file';
        this.selectedFile = undefined;
        return;
      }

      if (file.size > maxSize) {
        this.errorMessage = 'File size must be less than 5MB';
        this.selectedFile = undefined;
        return;
      }

      this.selectedFile = file;
      this.errorMessage = '';
      this.successMessage = '';
    }
  }

  uploadDocument() {
    this.errorMessage = '';
    this.successMessage = '';

    // Validation
    if (!this.documentName?.trim()) {
      this.errorMessage = "Please provide document name (e.g., Aadhar, PAN)";
      return;
    }
    
    if (!this.selectedFile) {
      this.errorMessage = "Please select a document file";
      return;
    }

    if (!this.accountHolderName?.trim()) {
      this.errorMessage = "Please provide account holder name";
      return;
    }

    if (!this.bankAccountNumber?.trim()) {
      this.errorMessage = "Please provide bank account number";
      return;
    }

    if (!this.bankIfsc?.trim()) {
      this.errorMessage = "Please provide IFSC code";
      return;
    }

    if (!this.bankName?.trim()) {
      this.errorMessage = "Please provide bank name";
      return;
    }

    // Validate IFSC format (basic check)
    const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!ifscPattern.test(this.bankIfsc.toUpperCase())) {
      this.errorMessage = "Invalid IFSC code format (e.g., SBIN0001234)";
      return;
    }

    this.uploading = true;

    let docSuccess = false;
    let bankSuccess = false;
    let docError = '';
    let bankError = '';

    // Upload document
    this.employeeService.uploadDocument(this.orgId, this.employeeId, this.documentName, this.selectedFile)
      .subscribe({
        next: () => {
          docSuccess = true;
          if (bankSuccess) this.handleUploadSuccess();
        },
        error: err => {
          docError = "Document upload failed: " + (err.error?.message || err.message || 'Unknown error');
          this.showCombinedResult(docError, bankError);
        }
      });

    // Submit bank details
    const bankDetails = {
      accountHolderName: this.accountHolderName.trim(),
      accountNumber: this.bankAccountNumber.trim(),
      ifscCode: this.bankIfsc.trim().toUpperCase(),
      bankName: this.bankName.trim()
    };

    this.employeeService.submitBankDetails(this.employeeId, bankDetails)
      .subscribe({
        next: () => {
          bankSuccess = true;
          if (docSuccess) this.handleUploadSuccess();
        },
        error: err => {
          bankError = "Bank details submission failed: " + (err.error?.message || err.message || 'Unknown error');
          this.showCombinedResult(docError, bankError);
        }
      });
  }

  handleUploadSuccess() {
    this.successMessage = "✓ Document and bank details uploaded successfully! Pending organization verification.";
    this.uploading = false;
    setTimeout(() => this.close.emit(), 2000);
  }

  showCombinedResult(docError: string, bankError: string) {
    this.errorMessage = [docError, bankError].filter(Boolean).join(' | ');
    this.uploading = false;
  }

  cancel() {
    this.close.emit();
  }
}
