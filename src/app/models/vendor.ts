// ==================== VENDOR MODELS ====================

export interface Vendor {
  id: number;
  organizationId: number;
  name: string;
  contactEmail?: string;
  contactPhone?: string;
  accountHolderName?: string;
  accountNumber?: string;
  ifscCode?: string;
  bankName?: string;
  kycStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  status: 'ACTIVE' | 'INACTIVE';
  documentRefs?: string;
}

export interface VendorCreateRequest {
  name: string;
  contactEmail?: string;
  contactPhone?: string;
  accountHolderName?: string;
  accountNumber?: string;
  ifscCode?: string;
  bankName?: string;
  documentRefs?: string;
}

export interface VendorUpdateRequest {
  name: string;
  contactEmail?: string;
  contactPhone?: string;
  accountHolderName?: string;
  accountNumber?: string;
  ifscCode?: string;
  bankName?: string;
  documentRefs?: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface VendorKycUpdateRequest {
  status: 'VERIFIED' | 'REJECTED';
  reason?: string;
}

// ==================== VENDOR PAYMENT BATCH MODELS ====================

export interface PaymentBatchCreateRequest {
  description?: string;
   paymentDate: string; 
  lines: PaymentLineRequest[];
}

export interface PaymentLineRequest {
  vendorId: number;
  amount: number;
  description?: string;
}

export interface PaymentBatchResponse {
  batchId: number; 
  organizationId: number;
  organizationName: string;
  type: 'VENDOR' | 'SALARY';
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXECUTED';
  totalAmount: number;
  totalLines: number;
  description?: string;
  scheduledDate?: string;
  createdBy: string;
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  lines?: PaymentLine[];
}

export interface PaymentLine {
  id: number;
  vendorId?: number;
  vendorName?: string;
  employeeId?: number;
  employeeName?: string;
  amount: number;
  description?: string;
  status: string;
}

export interface PaymentBatchApprovalRequest {
  batchId: number;
  approve: boolean;
  rejectionReason?: string;
}
export interface PaymentLineRequest {
  vendorId: number;
  amount: number;
  description?: string;
}
export interface ExecutionSummary {
  successCount: number;
  failureCount: number;
  totalAmount: number;
  details: string;
}
