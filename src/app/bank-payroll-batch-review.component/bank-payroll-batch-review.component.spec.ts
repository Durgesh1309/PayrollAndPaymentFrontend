import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankPayrollBatchReviewComponent } from './bank-payroll-batch-review.component';

describe('BankPayrollBatchReviewComponent', () => {
  let component: BankPayrollBatchReviewComponent;
  let fixture: ComponentFixture<BankPayrollBatchReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankPayrollBatchReviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BankPayrollBatchReviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
