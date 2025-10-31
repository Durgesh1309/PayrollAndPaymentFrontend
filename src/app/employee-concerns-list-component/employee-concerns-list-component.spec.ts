import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeConcernsListComponent } from './employee-concerns-list-component';

describe('EmployeeConcernsListComponent', () => {
  let component: EmployeeConcernsListComponent;
  let fixture: ComponentFixture<EmployeeConcernsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeConcernsListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeConcernsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
