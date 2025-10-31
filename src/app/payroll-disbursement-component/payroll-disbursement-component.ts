import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface EligibleEmployee {
  id: number;
  fullName: string;
  email: string;
  designation: string;
  salaryAmount: number;
  bankAccountNumber?: string;
  bankName?: string;
  kycStatus: string;
  hasTemplate: boolean;
  eligible: boolean;
  ineligibleReason?: string;
  selected: boolean; // For UI checkbox
}

interface OrganizationBalance {
  balance: number;
}

@Component({
  selector: 'app-payroll-disbursement',
  standalone:true,
  imports: [CommonModule,FormsModule],
  templateUrl: './payroll-disbursement-component.html',
  styleUrl: './payroll-disbursement-component.css'
})
export class PayrollDisbursementComponent implements OnInit {
@Input() orgId!: number;
  @Output() batchCreated = new EventEmitter<void>();

  employees: EligibleEmployee[] = [];
  organizationBalance: number = 0;
  salaryMonth: string = '';
  
  loading: boolean = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  backendBaseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.setCurrentMonth();
    this.fetchOrganizationBalance();
    this.fetchEligibleEmployees();
  }

  setCurrentMonth(): void {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    this.salaryMonth = `${year}-${month}-01`;
  }

  fetchOrganizationBalance(): void {
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.get<any>(`${this.backendBaseUrl}/api/organization/${this.orgId}`, { headers })
      .subscribe({
        next: (org) => {
          this.organizationBalance = org.balance || 0;
        },
        error: (err) => {
          console.error('Failed to fetch organization balance', err);
          this.errorMessage = 'Failed to load organization balance';
        }
      });
  }

  fetchEligibleEmployees(): void {
  const token = localStorage.getItem('jwtToken');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  
  this.loading = true;
  
  this.http.get<any>(`${this.backendBaseUrl}/api/organization/${this.orgId}/employee`, { headers })
    .subscribe({
      next: (response) => {
        const employeeList = response.content || response;
        
        this.employees = employeeList.map((emp: any) => {
          const salaryAmount = this.calculateSalary(emp);
          const verifiedBankAccount = emp.bankAccounts?.find((ba: any) => ba.kycStatus === 'VERIFIED');
          const hasTemplate = !!emp.salaryTemplate;
          const hasVerifiedKyc = !!verifiedBankAccount;
          
          // ✅ FIX: Handle status correctly
          const status = emp.status?.toString() || '';
          const isActive = status.toUpperCase() === 'ACTIVE';
          
          const eligibilityCheck = {
            isActive,
            hasTemplate,
            hasVerifiedKyc
          };
          
          const eligible = eligibilityCheck.isActive && eligibilityCheck.hasTemplate && eligibilityCheck.hasVerifiedKyc;
          
          let ineligibleReason = '';
          if (!eligibilityCheck.isActive) ineligibleReason = 'Employee is inactive';
          else if (!eligibilityCheck.hasTemplate) ineligibleReason = 'No salary template assigned';
          else if (!eligibilityCheck.hasVerifiedKyc) ineligibleReason = 'Bank KYC not verified';
          
          return {
            id: emp.id,
            fullName: emp.fullName,
            email: emp.email,
            designation: emp.designation || 'N/A',
            salaryAmount: salaryAmount,
            bankAccountNumber: verifiedBankAccount?.accountNumber,
            bankName: verifiedBankAccount?.bankName,
            kycStatus: hasVerifiedKyc ? 'VERIFIED' : 'PENDING',
            hasTemplate: hasTemplate,
            eligible: eligible,
            ineligibleReason: ineligibleReason,
            selected: false
          };
        });
        
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to fetch employees', err);
        this.errorMessage = 'Failed to load employees';
        this.loading = false;
      }
    });
}

  calculateSalary(emp: any): number {
    const template = emp.salaryTemplate;
    if (!template) return 0;

    const basic = emp.overrideBasicSalary || template.basicSalary || 0;
    const hra = emp.overrideHra || template.hra || 0;
    const allowances = emp.overrideAllowances || template.allowances || 0;
    const deductions = emp.overrideDeductions || template.deductions || 0;

    return basic + hra + allowances - deductions;
  }

  getIneligibleReason(hasTemplate: boolean, hasVerifiedKyc: boolean, isActive: boolean): string {
  if (!isActive) return 'Employee is inactive';
  if (!hasTemplate) return 'No salary template assigned';
  if (!hasVerifiedKyc) return 'Bank KYC not verified';
  return '';
}

  toggleSelectAll(): void {
    const eligibleEmployees = this.employees.filter(e => e.eligible);
    const allSelected = eligibleEmployees.every(e => e.selected);
    
    eligibleEmployees.forEach(e => e.selected = !allSelected);
  }

  get selectedEmployees(): EligibleEmployee[] {
    return this.employees.filter(e => e.selected);
  }

  get totalAmount(): number {
    return this.selectedEmployees.reduce((sum, emp) => sum + emp.salaryAmount, 0);
  }

  get hasSufficientBalance(): boolean {
    return this.organizationBalance >= this.totalAmount;
  }

  get canSubmit(): boolean {
    return this.selectedEmployees.length > 0 && 
           this.hasSufficientBalance && 
           !!this.salaryMonth;
  }

  submitBatch(): void {
    if (!this.canSubmit) {
      this.errorMessage = 'Cannot submit: Check balance and employee selection';
      return;
    }

    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    const payload = {
      employeeIds: this.selectedEmployees.map(e => e.id),
      salaryMonth: this.salaryMonth
    };

    this.loading = true;
    this.errorMessage = null;
    this.successMessage = null;

    this.http.post(`${this.backendBaseUrl}/api/organization/${this.orgId}/payroll/batches`, payload, { headers })
      .subscribe({
        next: (response) => {
          this.successMessage = 'Payroll batch created successfully! Pending bank admin approval.';
          this.loading = false;
          this.batchCreated.emit();
          
          // Reset selection
          this.employees.forEach(e => e.selected = false);
        },
        error: (err) => {
          console.error('Failed to create batch', err);
          this.errorMessage = err.error?.message || 'Failed to create payroll batch';
          this.loading = false;
        }
      });
  }
}
