import { InjectionToken } from '@angular/core';
import { TrackerConfig } from '../models/tracking.models';

export const TRACKER_CONFIG = new InjectionToken<TrackerConfig>('TRACKER_CONFIG');