// employee-list-component.ts - COMPLETE ENHANCED VERSION
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExportService } from '../Services/export-service';
import { AssignSalaryTemplateComponent } from '../assign-salary-template-component/assign-salary-template-component';


export interface Employee {
  id: number;
  fullName: string;
  email: string;
  employeeCode: string;
  department?: string;
  designation?: string;
  dateOfJoining?: string;
  status?: string;
  salaryTemplateName?: string;
}

@Component({
  selector: 'app-employee-list-component',
  standalone: true,
  imports: [FormsModule, CommonModule,AssignSalaryTemplateComponent],
  templateUrl: './employee-list-component.html',
  styleUrls: ['./employee-list-component.css']
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  selectedEmployeeId: number | null = null;
  orgId: number = Number(localStorage.getItem('organizationId'));
  
  // ✅ NEW - Filter & Sort State
  showFilters = false;
  isLoading = false;
  isExporting = false;
  
  filters = {
    search: '',
    status: '',
    department: '',
    designation: '',
    joiningFrom: '',
    joiningTo: ''
  };

  // Department list (you can fetch from API or hardcode common values)
  departments: string[] = [];
  uniqueDepartments: Set<string> = new Set();
  
  // Status options
  statusOptions = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];

  constructor(
    private http: HttpClient,
    private exportService: ExportService
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  // ✅ ENHANCED - Load employees with filters
  // employee-list-component.ts - FIX loadEmployees() method

loadEmployees(): void {
  this.isLoading = true;
  const token = localStorage.getItem('jwtToken');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

  let url = `http://localhost:8080/api/organization/${this.orgId}/employees?`;
  
  if (this.filters.status) {
    url += `status=${this.filters.status}&`;
  }
  if (this.filters.search) {
    url += `search=${encodeURIComponent(this.filters.search)}&`;
  }

  this.http.get<any>(url, { headers }).subscribe({  // ✅ Changed to <any>
    next: (data) => {
      console.log('API Response:', data);  // ✅ Check what you're getting
    console.log('Is Array?', Array.isArray(data));
      // ✅ FIX: Handle both array and object responses
      if (Array.isArray(data)) {
        this.employees = data;
      } else if (data && data.content) {
        this.employees = data.content;  // Handle paginated response
      } else if (data && Array.isArray(data.data)) {
        this.employees = data.data;  // Handle wrapped response
      } else {
        console.error('Unexpected data format:', data);
        this.employees = [];
      }
      
      this.applyClientSideFilters();
      this.extractDepartments();
      this.isLoading = false;
    },
    error: (err) => {
      console.error('Failed to load employees', err);
      this.employees = [];  // ✅ Initialize as empty array on error
      this.filteredEmployees = [];
      this.isLoading = false;
    }
  });
}

  // ✅ NEW - Extract unique departments from loaded employees
  extractDepartments(): void {
    this.uniqueDepartments.clear();
    this.employees.forEach(emp => {
      if (emp.department) {
        this.uniqueDepartments.add(emp.department);
      }
    });
    this.departments = Array.from(this.uniqueDepartments).sort();
  }

  // ✅ NEW - Apply client-side filters (for department, designation, date)
  applyClientSideFilters(): void {
    this.filteredEmployees = this.employees.filter(emp => {
      // Department filter
      if (this.filters.department && emp.department !== this.filters.department) {
        return false;
      }

      // Designation filter (contains)
      if (this.filters.designation) {
        const designation = emp.designation?.toLowerCase() || '';
        const filter = this.filters.designation.toLowerCase();
        if (!designation.includes(filter)) {
          return false;
        }
      }

      // Joining date filters
      if (this.filters.joiningFrom && emp.dateOfJoining) {
        if (emp.dateOfJoining < this.filters.joiningFrom) {
          return false;
        }
      }

      if (this.filters.joiningTo && emp.dateOfJoining) {
        if (emp.dateOfJoining > this.filters.joiningTo) {
          return false;
        }
      }

      return true;
    });
  }

  // ✅ NEW - Apply all filters
  applyFilters(): void {
    this.loadEmployees();
  }

  // ✅ NEW - Clear all filters
  clearFilters(): void {
    this.filters = {
      search: '',
      status: '',
      department: '',
      designation: '',
      joiningFrom: '',
      joiningTo: ''
    };
    this.loadEmployees();
  }

  // ✅ NEW - Export to CSV
  exportCsv(): void {
    this.isExporting = true;
    
    // Note: You need to implement backend endpoint /api/organization/{orgId}/employees/export.csv
    // For now, using client-side export as fallback
    
    const csvData = this.generateCsvData();
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const filename = `Employees_${this.orgId}_${new Date().toISOString().slice(0,10)}.csv`;
    this.exportService.downloadFile(blob, filename);
    this.isExporting = false;
  }

  // ✅ NEW - Generate CSV data from current employees
  private generateCsvData(): string {
    const headers = ['ID', 'Employee Code', 'Full Name', 'Email', 'Department', 'Designation', 'Date of Joining', 'Status'];
    const rows = this.filteredEmployees.map(emp => [
      emp.id,
      emp.employeeCode || '',
      emp.fullName || '',
      emp.email || '',
      emp.department || '',
      emp.designation || '',
      emp.dateOfJoining || '',
      emp.status || 'ACTIVE'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return '\ufeff' + csvContent; // UTF-8 BOM for Excel compatibility
  }

  // ✅ NEW - Export to PDF (requires backend implementation)
  exportPdf(): void {
    alert('PDF export requires backend implementation. Please implement /api/organization/{orgId}/employees/export.pdf endpoint');
  }

  // Keep your existing methods
  openAssignSalary(employeeId: number): void {
    this.selectedEmployeeId = employeeId;
  }

  closeAssignSalary(): void {
    this.selectedEmployeeId = null;
    this.loadEmployees();
  }
}
