import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

interface Payslip {
  payslipId: number;
  periodLabel: string;
  periodStart: string;
  periodEnd: string;
  employee: {
    code: string;
    name: string;
    department: string;
    designation: string;
  };
  organization: {
    name: string;
    address: string;
    contactNumber: string;
    supportEmail: string;
  };
  earnings: { name: string; amount: number }[];
  deductions: { name: string; amount: number }[];
  totals: {
    grossEarnings: number;
    totalDeductions: number;
    netPay: number;  // ✅ CHANGE THIS TO MATCH YOUR DTO
    currency: string;
  };
  payment: {
    paidDate: string;
    paymentRef: string;
    bankName: string;
    maskedAccount: string;
  };
  generatedAt: string;
  disclaimer: string;
}

@Component({
  selector: 'app-employee-payslips-component',
  imports: [CommonModule,FormsModule],
  templateUrl: './employee-payslips-component.html',
  styleUrl: './employee-payslips-component.css'
})
export class EmployeePayslipsComponent {
  payslips: Payslip[] = [];
  selectedPayslip: Payslip | null = null;
  loading: boolean = false;
  errorMessage: string | null = null;
  backendBaseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchPayslips();
  }

  fetchPayslips(): void {
  const token = localStorage.getItem('jwtToken');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

  this.loading = true;
  this.errorMessage = null;

  this.http.get<any[]>(`${this.backendBaseUrl}/api/employee/payslips`, { headers })
    .subscribe({
      next: (payslipList) => {
        if (payslipList && payslipList.length > 0) {
          const requests = payslipList.map(item => 
            this.http.get<Payslip>(`${this.backendBaseUrl}/api/employee/payslips/${item.payslipId}/view`, { headers })
          );
          
          forkJoin(requests).subscribe({
            next: (fullPayslips) => {
              this.payslips = fullPayslips;
              this.loading = false;
            },
            error: (err) => {
              console.error('❌ Failed to load full payslips:', err);
              this.errorMessage = 'Failed to load payslip details';
              this.loading = false;
            }
          });
        } else {
          this.payslips = [];
          this.loading = false;
        }
      },
      error: (err) => {
        console.error('❌ Failed to load payslips:', err);
        this.errorMessage = 'Failed to load payslips';
        this.loading = false;
      }
    });
}
  viewPayslip(payslip: Payslip): void {
    this.selectedPayslip = payslip;
  }

  closePayslip(): void {
    this.selectedPayslip = null;
  }

  downloadPayslip(payslip: Payslip): void {
  const token = localStorage.getItem('jwtToken');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

  this.http.get(
    `${this.backendBaseUrl}/api/employee/payslips/${payslip.payslipId}/pdf`,
    { 
      headers, 
      responseType: 'blob'
    }
  ).subscribe({
    next: (blob: Blob) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Generate filename: EMP2345_Oct_2025_Payslip.pdf
      const filename = `${payslip.employee.code}_${payslip.periodLabel.replace(/\s+/g, '_')}_Payslip.pdf`;
      link.download = filename;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('✅ PDF downloaded:', filename);
    },
    error: (err) => {
      console.error('❌ PDF download failed:', err);
      alert('Failed to download PDF. Please try again.');
    }
  });
}

  printPayslip(): void {
    window.print();
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  }

  formatCurrency(amount: number): string {
    if (!amount && amount !== 0) return '₹0.00';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  }

  // ✅ ADD SAFE GETTER FOR NET PAY
  getNetPay(payslip: Payslip): number {
    return payslip?.totals?.netPay || 0;
  }

  getGrossEarnings(payslip: Payslip): number {
    return payslip?.totals?.grossEarnings || 0;
  }

  getTotalDeductions(payslip: Payslip): number {
    return payslip?.totals?.totalDeductions || 0;
  }

}
