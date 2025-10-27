import { Injectable, Inject } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError, Event as RouterEvent } from '@angular/router';
import { TRACKER_CONFIG } from '../tokens/tracker.tokens';
import { TrackerConfig, TrackingEvent, EventType } from '../models/tracking.models';
import { DetectionService } from '../../detection/services/detection.service';
import { FormCaptureService } from '../../capture/services/form-capture.service';
import { filter } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class TrackerService {
    private sessionId: string = '';
    private userId?: string;
    private isInitialized = false;

    // navigation timing
    private navStartAt: number | null = null;
    private lastUrl: string | null = null;

    constructor(
        @Inject(TRACKER_CONFIG) private config: TrackerConfig,
        private detectionService: DetectionService,
        private formCaptureService: FormCaptureService
    ) { }

    initialize(router: Router): Promise<void> {
        if (this.isInitialized) {
            return Promise.resolve();
        }

        console.log('[Tracker] Initializing with config:', this.config);

        // Start session
        this.startSession();

        // Attach to router
        this.attachToRouter(router);

        // Initialize detection
        this.detectionService.initialize();

        // Attach form listeners
        if (this.config.modules?.forms !== false) {
            this.formCaptureService.attachFormListeners();
        }

        // Attach click listeners (buttons / clicks)
        if (this.config.modules?.clicks !== false) {
            this.formCaptureService.attachClickListeners();
        }

        // Schedule DOM scan
        this.scheduleInitialScan();

        this.isInitialized = true;
        console.log('[Tracker] Initialization complete');

        return Promise.resolve();
    }

    startSession(): void {
        this.sessionId = this.generateSessionId();
        console.log('[Tracker] Session started:', this.sessionId);

        this.track({
            eventType: EventType.SESSION_START,
            timestamp: Date.now(),
            sessionId: this.sessionId,
            data: {
                url: window.location.href,
                referrer: document.referrer,
                userAgent: navigator.userAgent
            }
        });
    }

    attachToRouter(router: Router): void {
        router.events
            .pipe(filter((event): event is RouterEvent =>
                event instanceof NavigationStart ||
                event instanceof NavigationEnd ||
                event instanceof NavigationCancel ||
                event instanceof NavigationError
            ))
            .subscribe((event: RouterEvent) => {
                if (event instanceof NavigationStart) {
                    this.navStartAt = Date.now();
                    this.lastUrl = (this.lastUrl === null) ? window.location.pathname : this.lastUrl;
                    // emit route start if desired
                    this.track({
                        eventType: EventType.ROUTE_CHANGE,
                        timestamp: Date.now(),
                        sessionId: this.sessionId,
                        route: {
                            from: this.lastUrl || undefined,
                            to: (event as NavigationStart).url,
                            status: 'start'
                        }
                    });
                }

                if (event instanceof NavigationEnd) {
                    const duration = this.navStartAt ? Date.now() - this.navStartAt : undefined;
                    const url = event.urlAfterRedirects || (event as NavigationEnd).url;
                    // PAGE_VIEW existing behaviour
                    this.track({
                        eventType: EventType.PAGE_VIEW,
                        timestamp: Date.now(),
                        sessionId: this.sessionId,
                        page: {
                            url,
                            path: url,
                            title: document.title,
                            referrer: document.referrer
                        }
                    });

                    // ROUTE_CHANGE with duration
                    this.track({
                        eventType: EventType.ROUTE_CHANGE,
                        timestamp: Date.now(),
                        sessionId: this.sessionId,
                        route: {
                            from: this.lastUrl || undefined,
                            to: url,
                            status: 'end',
                            durationMs: duration
                        }
                    });

                    // update lastUrl and reset timer
                    this.lastUrl = url;
                    this.navStartAt = null;

                    // Re-scan DOM after navigation (for lazy-loaded components)
                    setTimeout(() => {
                        this.detectionService.scanDOM();
                    }, 100);
                }

                if (event instanceof NavigationCancel) {
                    const duration = this.navStartAt ? Date.now() - this.navStartAt : undefined;
                    this.track({
                        eventType: EventType.ROUTE_CHANGE,
                        timestamp: Date.now(),
                        sessionId: this.sessionId,
                        route: {
                            from: this.lastUrl || undefined,
                            to: (event as NavigationCancel).url || '',
                            status: 'cancel',
                            durationMs: duration
                        }
                    });
                    this.navStartAt = null;
                }

                if (event instanceof NavigationError) {
                    const duration = this.navStartAt ? Date.now() - this.navStartAt : undefined;
                    this.track({
                        eventType: EventType.ROUTE_CHANGE,
                        timestamp: Date.now(),
                        sessionId: this.sessionId,
                        route: {
                            from: this.lastUrl || undefined,
                            to: (event as NavigationError).url || '',
                            status: 'error',
                            durationMs: duration,
                            error: (event as NavigationError).error?.toString?.() || (event as NavigationError).error
                        }
                    });
                    this.navStartAt = null;
                }
            });
    }

    scheduleInitialScan(): void {
        // Use requestIdleCallback if available, otherwise setTimeout
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
                this.detectionService.scanDOM();
            });
        } else {
            setTimeout(() => {
                this.detectionService.scanDOM();
            }, 100);
        }
    }

    track(event: Partial<TrackingEvent>): void {
        if (!this.config.enabled && this.config.enabled !== undefined) {
            return;
        }

        const fullEvent: TrackingEvent = {
            eventId: this.generateEventId(),
            sessionId: this.sessionId,
            userId: this.userId,
            timestamp: Date.now(),
            eventType: event.eventType || EventType.CUSTOM,
            ...event
        } as TrackingEvent;

        console.log('[Tracker] Event tracked:', fullEvent);

        // TODO: Queue and send to backend
        this.sendToBackend(fullEvent);
    }

    private sendToBackend(event: TrackingEvent): void {
        // For now, just log to console
        // In production, this would send to the API endpoint
        console.log('[Tracker] Sending to backend:', {
            endpoint: this.config.apiEndpoint,
            projectId: this.config.projectId,
            event
        });
    }

    setUserId(userId: string): void {
        this.userId = userId;
        console.log('[Tracker] User ID set:', userId);
    }

    getSessionId(): string {
        return this.sessionId;
    }

    private generateSessionId(): string {
        return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    private generateEventId(): string {
        return `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    destroy(): void {
        this.detectionService.stopWatching();
        this.formCaptureService.detachListeners();
        this.isInitialized = false;
        console.log('[Tracker] Destroyed');
    }
}