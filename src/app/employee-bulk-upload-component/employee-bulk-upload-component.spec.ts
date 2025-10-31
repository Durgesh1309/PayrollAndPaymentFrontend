import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeBulkUploadComponent } from './employee-bulk-upload-component';

describe('EmployeeBulkUploadComponent', () => {
  let component: EmployeeBulkUploadComponent;
  let fixture: ComponentFixture<EmployeeBulkUploadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeBulkUploadComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeBulkUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
