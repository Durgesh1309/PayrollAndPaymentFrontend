import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-employee-raise-concern',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-raise-concern-component.html',
  styleUrls: ['./employee-raise-concern-component.css']
})
export class EmployeeRaiseConcernComponent {
  @Input() orgId!: number;
  @Input() employeeId!: number;
  @Output() close = new EventEmitter<void>();
  @Output() concernCreated = new EventEmitter<void>();

  backendUrl = 'http://localhost:8080';
  
  concern = {
    category: 'GENERAL',
    subject: '',
    description: '',
    attachmentRefs: [] as string[],
    payslipId: null as number | null
  };

  categories = [
    { value: 'GENERAL', label: 'General Query' },
    { value: 'PAYSLIP', label: 'Payslip Issue' },
    { value: 'SALARY', label: 'Salary Related' },
    { value: 'PAYMENT_STATUS', label: 'Payment Status' }
  ];

  isSubmitting = false;
  errorMessage = '';
  selectedFiles: File[] = [];
  uploadedFiles: string[] = [];
  isUploading = false;

  // ✅ NEW - Toast notification system
  showToast = false;
  toastMessage = '';
  toastType: 'success' | 'error' | 'info' = 'info';

  constructor(private http: HttpClient) {}

  onFileSelected(event: any): void {
    const files = Array.from(event.target.files) as File[];
    
    if (files.length + this.selectedFiles.length > 5) {
      this.showToastNotification('Maximum 5 files allowed', 'error');
      return;
    }

    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        this.showToastNotification('File size must be under 10MB', 'error');
        return;
      }
      
      const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!validTypes.includes(file.type)) {
        this.showToastNotification('Only JPG, PNG, PDF allowed', 'error');
        return;
      }
    }

    this.selectedFiles.push(...files);
    this.errorMessage = '';
  }

  removeFile(index: number): void {
    this.selectedFiles.splice(index, 1);
  }

  async uploadFiles(): Promise<void> {
    if (this.selectedFiles.length === 0) return;

    this.isUploading = true;
    this.errorMessage = '';

    try {
      const token = localStorage.getItem('jwtToken');
      const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

      for (const file of this.selectedFiles) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await this.http.post<any>(
          `${this.backendUrl}/api/organization/${this.orgId}/employees/${this.employeeId}/concerns/attachments`,
          formData,
          { headers }
        ).toPromise();

        this.uploadedFiles.push(response.url);
      }

      this.selectedFiles = [];
      this.showToastNotification('Files uploaded successfully!', 'success');
    } catch (error: any) {
      this.errorMessage = error.error?.message || 'File upload failed';
      this.showToastNotification(this.errorMessage, 'error');
    } finally {
      this.isUploading = false;
    }
  }

  async submitConcern(): Promise<void> {
    if (!this.concern.subject || !this.concern.description) {
      this.showToastNotification('Subject and description are required', 'error');
      return;
    }

    if (this.concern.subject.length < 5) {
      this.showToastNotification('Subject must be at least 5 characters', 'error');
      return;
    }

    if (this.concern.description.length < 20) {
      this.showToastNotification('Description must be at least 20 characters', 'error');
      return;
    }

    // Upload files first if any
    if (this.selectedFiles.length > 0) {
      await this.uploadFiles();
      if (this.errorMessage) return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const payload = {
      ...this.concern,
      attachmentRefs: this.uploadedFiles
    };

    this.http.post(
      `${this.backendUrl}/api/organization/${this.orgId}/employees/${this.employeeId}/concerns`,
      payload,
      { headers }
    ).subscribe({
      next: () => {
        this.showToastNotification('✓ Concern submitted successfully!', 'success');
        
        // ✅ Auto-close modal after 1.5 seconds
        setTimeout(() => {
          this.concernCreated.emit();
          this.close.emit();
        }, 1500);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to submit concern';
        this.showToastNotification(this.errorMessage, 'error');
        this.isSubmitting = false;
      }
    });
  }

  // ✅ NEW - Toast notification method
  showToastNotification(message: string, type: 'success' | 'error' | 'info'): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;

    // Auto-hide after 3 seconds
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

  closeModal(): void {
    this.close.emit();
  }
}
