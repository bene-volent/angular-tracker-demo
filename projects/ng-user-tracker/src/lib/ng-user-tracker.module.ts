import { NgModule, ModuleWithProviders, APP_INITIALIZER, EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { TrackerService } from './core/services/tracker.service';
import { DetectionService } from './detection/services/detection.service';
import { ElementRegistryService } from './detection/services/element-registry.service';
import { FormDetectorService } from './detection/services/form-detector.service';
import { ComponentDetectorService } from './detection/services/component-detector.service';
import { FormCaptureService } from './capture/services/form-capture.service';
import { TRACKER_CONFIG } from './core/tokens/tracker.tokens';
import { TrackerConfig } from './core/models/tracking.models';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { ApiInterceptor } from './core/interceptors/api.interceptor';

export function trackerInitializerFactory(

  trackerService: TrackerService,
  router: Router
) {
  return () => {
    return trackerService.initialize(router);
  };
}

/**
 * Provides all tracker services and configuration
 * Use this in standalone apps or with provideXXX pattern
 */
export function provideUserTracker(config: TrackerConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: TRACKER_CONFIG,
      useValue: config
    },
    TrackerService,
    DetectionService,
    ElementRegistryService,
    FormDetectorService,
    ComponentDetectorService,
    FormCaptureService,
    {
      provide: APP_INITIALIZER,
      useFactory: trackerInitializerFactory,
      deps: [TrackerService, Router],
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ApiInterceptor,
      multi: true
    }
  ]);
}

/**
 * Traditional NgModule for module-based apps
 * @deprecated Use provideUserTracker() for standalone apps
 */
@NgModule({
  imports: [CommonModule]
})
export class NgUserTrackerModule {
  static forRoot(config: TrackerConfig): ModuleWithProviders<NgUserTrackerModule> {
    return {
      ngModule: NgUserTrackerModule,
      providers: [
        {
          provide: TRACKER_CONFIG,
          useValue: config
        },
        TrackerService,
        DetectionService,
        ElementRegistryService,
        FormDetectorService,
        ComponentDetectorService,
        FormCaptureService,
        {
          provide: APP_INITIALIZER,
          useFactory: trackerInitializerFactory,
          deps: [TrackerService, Router],
          multi: true
        },
        {
          provide: HTTP_INTERCEPTORS,
          useClass: ApiInterceptor,
          multi: true
        }
      ]
    };
  }

  static forChild(): ModuleWithProviders<NgUserTrackerModule> {
    return {
      ngModule: NgUserTrackerModule,
      providers: []
    };
  }
}