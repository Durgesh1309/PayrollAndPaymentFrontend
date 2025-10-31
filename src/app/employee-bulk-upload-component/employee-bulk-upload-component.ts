// employee-bulk-upload-component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EmployeeBulkResultDTO } from '../models/EmployeeBulkResultDTO';
import { EmployeeService } from '../Services/employee-service';

@Component({
  selector: 'app-employee-bulk-upload',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-bulk-upload-component.html',
  styleUrls: ['./employee-bulk-upload-component.css']
})
export class EmployeeBulkUploadComponent {
  @Input() organizationId!: number;
  
  selectedFile: File | null = null;
  uploadResults: EmployeeBulkResultDTO[] = [];
  isLoading = false;
  errorMessage = '';
  warningMessage = '';
  
  // File validation constants
  private readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  private readonly ALLOWED_EXTENSIONS = ['.csv'];
  private readonly REQUIRED_HEADERS = ['fullName', 'email', 'employeeCode'];

  constructor(private employeeService: EmployeeService) {}

  onFileSelected(event: any): void {
    // Reset previous states
    this.errorMessage = '';
    this.warningMessage = '';
    this.uploadResults = [];
    this.selectedFile = null;

    const file: File = event.target.files[0];
    
    if (!file) {
      return;
    }

    // Validate file type
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!this.ALLOWED_EXTENSIONS.includes(fileExtension)) {
      this.errorMessage = `Invalid file type. Only CSV files are allowed. You selected: ${fileExtension}`;
      event.target.value = ''; // Clear file input
      return;
    }

    // Validate file size
    if (file.size > this.MAX_FILE_SIZE) {
      this.errorMessage = `File size exceeds the maximum limit of 5MB. Your file size: ${(file.size / 1024 / 1024).toFixed(2)}MB`;
      event.target.value = '';
      return;
    }

    // Validate file is not empty
    if (file.size === 0) {
      this.errorMessage = 'The selected CSV file is empty. Please upload a valid file with employee data.';
      event.target.value = '';
      return;
    }

    // Validate CSV content (basic check)
    this.validateCsvContent(file).then(isValid => {
      if (isValid) {
        this.selectedFile = file;
      } else {
        event.target.value = '';
      }
    });
  }

  private async validateCsvContent(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter((line: string) => line.trim() !== '');
      
      if (lines.length < 2) {
        this.errorMessage = 'CSV file must contain at least a header row and one data row.';
        resolve(false);
        return;
      }

      // ✅ Fixed: Add proper type annotation for h parameter
      const headers = lines[0].split(',').map((h: string) => h.trim().toLowerCase());
      
      const missingHeaders = this.REQUIRED_HEADERS.filter(
        (required: string) => !headers.some((h: string) => h.includes(required.toLowerCase()))
      );

      if (missingHeaders.length > 0) {
        this.errorMessage = `CSV file is missing required columns: ${missingHeaders.join(', ')}. 
                             Expected format: fullName, email, employeeCode, dateOfJoining, department, designation`;
        resolve(false);
        return;
      }

      // Check for minimum columns
      if (headers.length < 3) {
        this.errorMessage = 'CSV file must have at least 3 columns (fullName, email, employeeCode).';
        resolve(false);
        return;
      }

      // Warning for large files
      if (lines.length > 100) {
        this.warningMessage = `Large file detected: ${lines.length - 1} employees. Processing may take some time.`;
      }

      resolve(true);
    };

    reader.onerror = () => {
      this.errorMessage = 'Error reading the file. Please try again.';
      resolve(false);
    };

    reader.readAsText(file);
  });
}


  onUpload(): void {
    if (!this.selectedFile) {
      this.errorMessage = 'Please select a CSV file to upload.';
      return;
    }

    if (!this.organizationId) {
      this.errorMessage = 'Organization ID is missing. Please refresh the page and try again.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.uploadResults = [];

    this.employeeService.bulkUploadEmployees(this.organizationId, this.selectedFile).subscribe({
      next: (results) => {
        this.uploadResults = results;
        this.isLoading = false;
        
        // Check if all failed
        const failedCount = this.getFailedCount();
        if (failedCount === results.length) {
          this.errorMessage = 'All employee uploads failed. Please check the error messages below and fix the CSV file.';
        } else if (failedCount > 0) {
          this.warningMessage = `${failedCount} out of ${results.length} employees failed to upload. Please review the errors below.`;
        }
      },
      error: (err) => {
        this.isLoading = false;
        
        // Handle different error types
        if (err.status === 0) {
          this.errorMessage = 'Unable to connect to server. Please check your internet connection.';
        } else if (err.status === 403) {
          this.errorMessage = 'You do not have permission to perform this action.';
        } else if (err.status === 413) {
          this.errorMessage = 'File size too large. Please reduce the number of employees or split into multiple files.';
        } else if (err.status === 415) {
          this.errorMessage = 'Unsupported file format. Please ensure you are uploading a valid CSV file.';
        } else if (err.error && err.error.message) {
          this.errorMessage = `Upload failed: ${err.error.message}`;
        } else {
          this.errorMessage = `Upload failed: ${err.message || 'Unknown error occurred'}`;
        }
      },
    });
  }

  getSuccessCount(): number {
    return this.uploadResults.filter(r => r.success).length;
  }

  getFailedCount(): number {
    return this.uploadResults.filter(r => !r.success).length;
  }

  downloadTemplate(): void {
    const csvContent = 'fullName,email,employeeCode,dateOfJoining,department,designation\n' +
                       'John Doe,john.doe@example.com,EMP001,2024-01-15,IT,Software Engineer\n' +
                       'Jane Smith,jane.smith@example.com,EMP002,2024-01-20,HR,HR Manager';
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'employee_template.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
