import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DocumentReviewModalComponent } from '../document-review-modal-component/document-review-modal-component';
import { DocumentResponseDTO, OrganizationAdminKycService } from '../Services/organization-admin-kyc-service';

@Component({
  selector: 'app-document-review-list',
  standalone: true,
  imports: [CommonModule, FormsModule, DocumentReviewModalComponent],
  template: `
    <div class="review-container">
      <div *ngIf="loading" class="loading-msg">Loading documents...</div>
      <div *ngIf="error" class="error-msg">{{ error }}</div>
      
      <div *ngIf="!loading && !documents.length && !error" class="empty-state">
      <div class="empty-icon">📑</div>
        <h3>No pending documents to review.</h3>
         <p>All employee documents have been reviewed or no documents have been submitted yet.</p>

      </div>

      <table *ngIf="!loading && documents.length" class="review-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Filename</th>
            <th>Status</th>
            <th>Reviewer</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let doc of documents">
            <td>{{ doc.name }}</td>
            <td><a [href]="doc.url" target="_blank" class="doc-link">{{ doc.filename }}</a></td>
            <td><span class="status-badge" [class]="doc.verificationStatus.toLowerCase()">{{ doc.verificationStatus }}</span></td>
            <td>{{ doc.reviewer || 'Not Reviewed' }}</td>
            <td><button class="review-btn" (click)="openReview(doc)">Review</button></td>
          </tr>
        </tbody>
      </table>

      <app-document-review-modal
        *ngIf="showModal && selectedDocument"
        [document]="selectedDocument"
        (close)="onReviewComplete()">
      </app-document-review-modal>
    </div>
  `,
  styles: [`
    .review-container {
      padding: 1rem 0;
    }

    .loading-msg,
    .empty-msg {
      background: #20293d;
      padding: 2rem;
      border-radius: 10px;
      text-align: center;
      color: #8395b0;
      font-size: 1.1rem;
    }

    .error-msg {
      background: #e74c3c;
      color: white;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
    }

    .review-table {
      width: 100%;
      border-collapse: collapse;
      background: #20293d;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }

    .review-table thead {
      background: #283345;
    }

    .empty-state {
      background: #20293d;
      padding: 4rem 2rem;
      border-radius: 10px;
      text-align: center;
      color: #fff;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
      opacity: 0.5;
    }

    .empty-state h3 {
      color: #2dd7e3;
      font-size: 1.5rem;
      margin: 0 0 1rem 0;
      font-weight: 600;
    }

    .empty-state p {
      color: #8395b0;
      font-size: 1rem;
      margin: 0;
      max-width: 500px;
      margin: 0 auto;
    }

    .error-msg {
      background: #e74c3c;
      color: white;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
    }

    .review-table th {
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      color: #2dd7e3;
      border-bottom: 2px solid #161c26;
      font-size: 0.95rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .review-table tbody tr {
      border-bottom: 1px solid #283345;
      transition: background 0.3s;
    }

    .review-table tbody tr:hover {
      background: #283345;
    }

    .review-table tbody tr:last-child {
      border-bottom: none;
    }

    .review-table td {
      padding: 1rem;
      color: #fff;
      font-size: 0.95rem;
    }

    .doc-link {
      color: #2dd7e3;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.3s;
    }

    .doc-link:hover {
      color: #26c2cf;
      text-decoration: underline;
    }

    .status-badge {
      display: inline-block;
      padding: 0.35rem 0.75rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-badge.pending {
      background: #f39c12;
      color: #181d23;
    }

    .status-badge.approved,
    .status-badge.verified {
      background: #27ae60;
      color: white;
    }

    .status-badge.rejected {
      background: #e74c3c;
      color: white;
    }

    .review-btn {
      background: #2dd7e3;
      color: #181d23;
      border: none;
      padding: 0.6rem 1.2rem;
      border-radius: 7px;
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.3s;
    }

    .review-btn:hover {
      background: #26c2cf;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(45, 215, 227, 0.3);
    }

    .review-btn:active {
      transform: translateY(0);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .review-table {
        font-size: 0.85rem;
      }

      .review-table th,
      .review-table td {
        padding: 0.75rem 0.5rem;
      }
    }
  `]
})
export class DocumentReviewListComponent implements OnInit {
  @Input() orgId!: number;
  @Output() reviewCompleted = new EventEmitter<void>();

  documents: DocumentResponseDTO[] = [];
  loading = false;
  error = '';

  selectedDocument?: DocumentResponseDTO;
  showModal = false;

  constructor(private service: OrganizationAdminKycService) {}

  ngOnInit() {
    this.loadDocuments();
  }

  loadDocuments() {
    this.loading = true;
    this.error = '';
    this.service.getPendingEmployeeDocuments(this.orgId).subscribe({
      next: (docs) => {
        this.documents = docs;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load documents: ' + (err.message || err.statusText);
        this.loading = false;
      }
    });
  }

  openReview(document: DocumentResponseDTO) {
    this.selectedDocument = document;
    this.showModal = true;
  }

  onReviewComplete() {
    this.showModal = false;
    this.selectedDocument = undefined;
    this.loadDocuments();
    this.reviewCompleted.emit();
  }
}
