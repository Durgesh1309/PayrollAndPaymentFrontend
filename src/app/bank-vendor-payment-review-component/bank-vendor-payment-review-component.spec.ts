import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankVendorPaymentReviewComponent } from './bank-vendor-payment-review-component';

describe('BankVendorPaymentReviewComponent', () => {
  let component: BankVendorPaymentReviewComponent;
  let fixture: ComponentFixture<BankVendorPaymentReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankVendorPaymentReviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BankVendorPaymentReviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
