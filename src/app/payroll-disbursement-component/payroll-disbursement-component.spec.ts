import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayrollDisbursementComponent } from './payroll-disbursement-component';

describe('PayrollDisbursementComponent', () => {
  let component: PayrollDisbursementComponent;
  let fixture: ComponentFixture<PayrollDisbursementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PayrollDisbursementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PayrollDisbursementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
