import { Component, OnInit } from '@angular/core';
import { EmployeeService } from '../Services/employee-service';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { KycDocumentUploadComponent } from '../kyc-document-upload-component/kyc-document-upload-component';
import { ChangePasswordComponent } from '../change-password-component/change-password-component';
import { EmployeePayslipsComponent } from '../employee-payslips-component/employee-payslips-component';
import { EmployeeRaiseConcernComponent } from '../employee-raise-concern-component/employee-raise-concern-component';
import { EmployeeConcernsListComponent } from '../employee-concerns-list-component/employee-concerns-list-component';
import { EmployeeProfileComponent } from '../employee-profile-component/employee-profile-component';

@Component({
  selector: 'app-employee-dash-board-component',
  templateUrl: './employee-dash-board-component.html',
  styleUrls: ['./employee-dash-board-component.css'],
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe, KycDocumentUploadComponent, 
    ChangePasswordComponent,EmployeePayslipsComponent,
    EmployeeRaiseConcernComponent,EmployeeConcernsListComponent,EmployeeProfileComponent],
})
export class EmployeeDashBoardComponent implements OnInit {
  employee: any = {};
  showKycUpload = false;
  currentSection: string = 'dashboard';
  showRaiseConcernModal: boolean = false;


  constructor(private employeeService: EmployeeService) {}

  ngOnInit() {
    this.loadEmployeeData();
  }

  loadEmployeeData() {
    this.employeeService.getEmployeeProfile().subscribe({
      next: (data) => {
        this.employee = data;
        console.log('Employee data loaded:', this.employee);
      },
      error: (err) => {
        console.error('Failed to fetch employee profile:', err);
      }
    });
  }

  refreshEmployeeData() {
    this.loadEmployeeData();
  }

  showSection(section: string) {
    this.currentSection = section;
  }

  openKycUpdate() {
    if (this.employee?.id && this.employee?.organizationId) {
      this.showKycUpload = true;
    } else {
      console.error('Employee or organization ID missing:', this.employee);
      alert('Cannot open KYC upload: Missing employee or organization information');
    }
  }

  onModalClose() {
    this.showKycUpload = false;
    this.refreshEmployeeData();
  }
  onConcernCreated(): void {
    this.showRaiseConcernModal = false;
  }
}
