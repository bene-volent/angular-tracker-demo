import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgUserTrackerComponent } from './ng-user-tracker.component';

describe('NgUserTrackerComponent', () => {
  let component: NgUserTrackerComponent;
  let fixture: ComponentFixture<NgUserTrackerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgUserTrackerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NgUserTrackerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
