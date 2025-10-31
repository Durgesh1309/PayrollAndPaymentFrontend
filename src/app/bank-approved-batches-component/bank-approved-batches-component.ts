import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface ApprovedBatch {
  batchId: number;
  organizationId: number;
  organizationName?: string;
  salaryMonth: string;
  totalAmount: number;
  status: string;
  lines: PayrollLine[];
  expanded?: boolean;
}

interface PayrollLine {
  lineId: number;
  employeeId: number;
  employeeName: string;
  amount: number;
  status: string;
}

@Component({
  selector: 'app-bank-approved-batches-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bank-approved-batches-component.html',
  styleUrl: './bank-approved-batches-component.css'
})
export class BankApprovedBatchesComponent implements OnInit {
  batches: ApprovedBatch[] = [];
  loading: boolean = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;
  executing: boolean = false;
  backendBaseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchApprovedBatches();
  }

  fetchApprovedBatches(): void {
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.loading = true;
    this.errorMessage = null;

    this.http.get<ApprovedBatch[]>(`${this.backendBaseUrl}/api/bank-admin/payroll/batches/approved`, { headers })
      .subscribe({
        next: (batches) => {
          console.log('✅ API Response:', batches);
          this.batches = batches.map(batch => ({ ...batch, expanded: false }));
          this.loading = false;
        },
        error: (err) => {
          console.error('❌ Failed to fetch approved batches:', err);
          this.errorMessage = 'Failed to load approved payroll batches. Please check your login status.';
          this.loading = false;
        }
      });
  }

  toggleBatchDetails(batch: ApprovedBatch): void {
    batch.expanded = !batch.expanded;
    console.log('Batch expanded:', batch.expanded);
    console.log('Batch lines:', batch.lines);
  }

  executeBatch(batch: ApprovedBatch): void {
    const confirmMessage = `Execute payroll batch for ${batch.organizationName || 'Organization #' + batch.organizationId}?

Total Amount: ₹${batch.totalAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}
Employees: ${batch.lines?.length || 0}

This will credit salaries to employee accounts and generate payslips.`;
    
    if (!confirm(confirmMessage)) {
      return;
    }

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.executing = true;
    this.errorMessage = null;
    this.successMessage = null;

    this.http.post<any>(`${this.backendBaseUrl}/api/bank-admin/payroll/batches/${batch.batchId}/execute`, {}, { headers })
      .subscribe({
        next: (response) => {
          console.log('✅ Execute response:', response);
          const paidCount = response.summary?.paidLines || 0;
          this.successMessage = `Batch executed successfully! ${paidCount} employee${paidCount !== 1 ? 's' : ''} paid.`;
          this.executing = false;
          
          // Refresh the list after 2 seconds
          setTimeout(() => {
            this.fetchApprovedBatches();
          }, 2000);
        },
        error: (err) => {
          console.error('❌ Failed to execute batch:', err);
          this.errorMessage = err.error?.message || 'Failed to execute payroll batch';
          this.executing = false;
        }
      });
  }

  formatMonth(monthStr: string): string {
    try {
      const date = new Date(monthStr);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    } catch {
      return monthStr;
    }
  }

  getInitial(name: string): string {
    return name && name.length > 0 ? name.charAt(0).toUpperCase() : '?';
  }
}
