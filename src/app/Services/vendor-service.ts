import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Vendor,
  VendorCreateRequest,
  VendorUpdateRequest,
  VendorKycUpdateRequest,
  PaymentBatchCreateRequest,
  PaymentBatchResponse,
  PaymentBatchApprovalRequest,
  ExecutionSummary
} from '../models/vendor';

@Injectable({
  providedIn: 'root'
})
export class VendorService {

  private baseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  // ==================== HELPER METHOD ====================

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('jwtToken');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // ==================== VENDOR CRUD OPERATIONS ====================

  /**
   * Create a new vendor for an organization
   * POST /api/organization/{orgId}/vendors
   */
  createVendor(orgId: number, vendor: VendorCreateRequest): Observable<Vendor> {
    return this.http.post<Vendor>(
      `${this.baseUrl}/api/organization/${orgId}/vendors`,
      vendor,
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * Get all vendors for an organization
   * GET /api/organization/{orgId}/vendors
   */
  getVendors(orgId: number): Observable<Vendor[]> {
    return this.http.get<Vendor[]>(
      `${this.baseUrl}/api/organization/${orgId}/vendors`,
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * Update a vendor
   * PUT /api/organization/{orgId}/vendors/{vendorId}
   */
  updateVendor(orgId: number, vendorId: number, vendor: VendorUpdateRequest): Observable<Vendor> {
    return this.http.put<Vendor>(
      `${this.baseUrl}/api/organization/${orgId}/vendors/${vendorId}`,
      vendor,
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * Delete a vendor
   * DELETE /api/organization/{orgId}/vendors/{vendorId}
   */
  deleteVendor(orgId: number, vendorId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/api/organization/${orgId}/vendors/${vendorId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  // ==================== VENDOR KYC OPERATIONS (Bank Admin) ====================

  /**
   * Update vendor KYC status (Bank Admin only)
   * POST /api/bank-admin/vendors/{vendorId}/kyc
   */
 updateVendorKyc(vendorId: number, kycUpdate: VendorKycUpdateRequest): Observable<any> {
  return this.http.post(
    `${this.baseUrl}/api/bank-admin/vendors/${vendorId}/kyc`,
    kycUpdate,
    { 
      headers: this.getAuthHeaders(),
      responseType: 'text'
    }
  );
}

  // ==================== VENDOR PAYMENT BATCH OPERATIONS ====================

  /**
   * Create a vendor payment batch (Organization Admin)
   * POST /api/organization/{orgId}/vendor-payments/batches
   */
  createPaymentBatch(orgId: number, batch: PaymentBatchCreateRequest): Observable<PaymentBatchResponse> {
    return this.http.post<PaymentBatchResponse>(
      `${this.baseUrl}/api/organization/${orgId}/vendor-payments/batches`,
      batch,
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * Get pending vendor payment batches (Bank Admin)
   * GET /api/bank-admin/vendor-payments/batches/pending
   */
  getPendingPaymentBatches(): Observable<PaymentBatchResponse[]> {
    return this.http.get<PaymentBatchResponse[]>(
      `${this.baseUrl}/api/bank-admin/vendor-payments/batches/pending`,
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * Review a vendor payment batch (Bank Admin)
   * POST /api/bank-admin/vendor-payments/batches/review
   */
  reviewPaymentBatch(approval: PaymentBatchApprovalRequest): Observable<string> {
    return this.http.post(
      `${this.baseUrl}/api/bank-admin/vendor-payments/batches/review`,
      approval,
      { headers: this.getAuthHeaders(), responseType: 'text' }
    );
  }

  /**
   * Execute approved vendor payment batch (Bank Admin)
   * POST /api/bank-admin/vendor-payments/batches/{batchId}/execute
   */
  executePaymentBatch(batchId: number): Observable<ExecutionSummary> {
    return this.http.post<ExecutionSummary>(
      `${this.baseUrl}/api/bank-admin/vendor-payments/batches/${batchId}/execute`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }
}
