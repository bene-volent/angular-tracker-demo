import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { TrackerService } from '../services/tracker.service';
import { EventType } from '../models/tracking.models';

@Injectable()
export class ApiInterceptor implements HttpInterceptor {
  constructor(private tracker: TrackerService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const started = Date.now();
    const method = req.method;
    const url = req.urlWithParams;
    const requestBody = req.body;

    return next.handle(req).pipe(
      tap(event => {
        if (event instanceof HttpResponse) {
          const duration = Date.now() - started;
          this.tracker.track({
            eventType: EventType.API_CALL,
            timestamp: Date.now(),
            sessionId: this.tracker.getSessionId(),
            api: {
              method,
              url,
              status: event.status,
              durationMs: duration,
              success: true,
              requestBody,
              responseBody: event.body
            }
          });
        }
      }),
      catchError((err: HttpErrorResponse) => {
        const duration = Date.now() - started;
        this.tracker.track({
          eventType: EventType.API_CALL,
          timestamp: Date.now(),
          sessionId: this.tracker.getSessionId(),
          api: {
            method,
            url,
            status: err.status,
            durationMs: duration,
            success: false,
            requestBody,
            errorMessage: err.message
          }
        });
        return throwError(() => err);
      })
    );
  }
}