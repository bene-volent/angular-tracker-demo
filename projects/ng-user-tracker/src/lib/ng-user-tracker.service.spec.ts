import { TestBed } from '@angular/core/testing';

import { NgUserTrackerService } from './ng-user-tracker.service';

describe('NgUserTrackerService', () => {
  let service: NgUserTrackerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NgUserTrackerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
