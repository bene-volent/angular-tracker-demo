import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideUserTracker } from '../../projects/ng-user-tracker/src/public-api';

export const appConfig: ApplicationConfig = {
  providers: [provideZoneChangeDetection({ eventCoalescing: true }), provideRouter(routes),
  provideUserTracker({
    projectId: 'demo-app-standalone',
    apiEndpoint: 'https://api.example.com/track',
    enabled: true,
    modules: {
      navigation: true,
      forms: true,
      clicks: true
    },
    performance: {
      debounceTime: 300,
      batchSize: 10
    },
    privacy: {
      maskFields: ['password', 'creditCard', 'cvv']
    }
  })

  ]
};
