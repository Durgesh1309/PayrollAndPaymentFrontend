import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeRaiseConcernComponent } from './employee-raise-concern-component';

describe('EmployeeRaiseConcernComponent', () => {
  let component: EmployeeRaiseConcernComponent;
  let fixture: ComponentFixture<EmployeeRaiseConcernComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeRaiseConcernComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeRaiseConcernComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
