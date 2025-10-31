import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-employee-concerns-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-concerns-list-component.html',
  styleUrls: ['./employee-concerns-list-component.css']
})
export class EmployeeConcernsListComponent implements OnInit {
  @Input() orgId!: number;
  @Input() employeeId!: number;

  backendUrl = 'http://localhost:8080';
  concerns: any[] = [];
  isLoading = false;
  errorMessage = '';

  // ✅ NEW - For detail modal
  selectedConcern: any = null;
  showDetailModal = false;
  concernEvents: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadConcerns();
  }

  loadConcerns(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<any>(
      `${this.backendUrl}/api/organization/${this.orgId}/employees/${this.employeeId}/concerns`,
      { headers }
    ).subscribe({
      next: (response) => {
        this.concerns = response.content || [];
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to load concerns';
        this.isLoading = false;
      }
    });
  }

  // ✅ NEW - Open concern detail
  openConcernDetail(concern: any): void {
    this.selectedConcern = concern;
    this.loadConcernDetail(concern.id);
    this.showDetailModal = true;
  }

  // ✅ NEW - Load full concern with events/timeline
  loadConcernDetail(concernId: number): void {
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<any>(
      `${this.backendUrl}/api/organization/${this.orgId}/employees/${this.employeeId}/concerns/${concernId}`,
      { headers }
    ).subscribe({
      next: (response) => {
        this.selectedConcern = response;
        this.concernEvents = response.events || [];
      },
      error: (error) => {
        this.errorMessage = 'Failed to load concern details';
      }
    });
  }

  // ✅ NEW - Close modal
  closeModal(): void {
    this.showDetailModal = false;
    this.selectedConcern = null;
    this.concernEvents = [];
  }

  getStatusClass(status: string): string {
    const statusMap: any = {
      'OPEN': 'status-open',
      'IN_PROGRESS': 'status-in-progress',
      'RESOLVED': 'status-resolved',
      'CLOSED': 'status-closed'
    };
    return statusMap[status] || '';
  }

  getCategoryLabel(category: string): string {
    const categoryMap: any = {
      'PAYSLIP': 'Payslip Issue',
      'SALARY': 'Salary Related',
      'PAYMENT_STATUS': 'Payment Status',
      'GENERAL': 'General Query'
    };
    return categoryMap[category] || category;
  }
}
