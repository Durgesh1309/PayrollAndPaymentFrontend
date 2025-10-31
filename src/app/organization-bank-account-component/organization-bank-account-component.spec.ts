import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganizationBankAccountComponent } from './organization-bank-account-component';

describe('OrganizationBankAccountComponent', () => {
  let component: OrganizationBankAccountComponent;
  let fixture: ComponentFixture<OrganizationBankAccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganizationBankAccountComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrganizationBankAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
