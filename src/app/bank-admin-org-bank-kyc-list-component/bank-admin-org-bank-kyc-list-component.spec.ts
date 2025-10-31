import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankAdminOrgBankKycListComponent } from './bank-admin-org-bank-kyc-list-component';

describe('BankAdminOrgBankKycListComponent', () => {
  let component: BankAdminOrgBankKycListComponent;
  let fixture: ComponentFixture<BankAdminOrgBankKycListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankAdminOrgBankKycListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BankAdminOrgBankKycListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
