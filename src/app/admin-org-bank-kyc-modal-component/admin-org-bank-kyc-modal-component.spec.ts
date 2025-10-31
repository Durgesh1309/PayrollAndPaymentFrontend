import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminOrgBankKycModalComponent } from './admin-org-bank-kyc-modal-component';

describe('AdminOrgBankKycModalComponent', () => {
  let component: AdminOrgBankKycModalComponent;
  let fixture: ComponentFixture<AdminOrgBankKycModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminOrgBankKycModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminOrgBankKycModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
