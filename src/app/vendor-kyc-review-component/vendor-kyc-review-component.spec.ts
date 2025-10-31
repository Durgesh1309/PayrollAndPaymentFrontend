import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorKycReviewComponent } from './vendor-kyc-review-component';

describe('VendorKycReviewComponent', () => {
  let component: VendorKycReviewComponent;
  let fixture: ComponentFixture<VendorKycReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendorKycReviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorKycReviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
