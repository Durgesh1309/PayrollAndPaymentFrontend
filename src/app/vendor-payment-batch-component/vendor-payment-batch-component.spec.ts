import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorPaymentBatchComponent } from './vendor-payment-batch-component';

describe('VendorPaymentBatchComponent', () => {
  let component: VendorPaymentBatchComponent;
  let fixture: ComponentFixture<VendorPaymentBatchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendorPaymentBatchComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorPaymentBatchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
