import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankApprovedBatchesComponent } from './bank-approved-batches-component';

describe('BankApprovedBatchesComponent', () => {
  let component: BankApprovedBatchesComponent;
  let fixture: ComponentFixture<BankApprovedBatchesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankApprovedBatchesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BankApprovedBatchesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
