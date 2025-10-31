import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgConcernsListComponent } from './org-concerns-list-component';

describe('OrgConcernsListComponent', () => {
  let component: OrgConcernsListComponent;
  let fixture: ComponentFixture<OrgConcernsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrgConcernsListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrgConcernsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
