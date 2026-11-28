import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError, timeout } from 'rxjs';
import { environment } from 'src/environments/environment';
import { GlobalFeedbackService } from '../services/feedback.service';

export const DEFAULT_TIMEOUT = 30000;

@Injectable()
export class AthInterceptor implements HttpInterceptor {
  constructor(private feedBack: GlobalFeedbackService) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${environment.apiKey}`),
    });
    return next.handle(authReq).pipe(
      timeout(DEFAULT_TIMEOUT),
      catchError((error) => {
        this.notify(error);
        return throwError(() => error);
      })
    );
  }

  // Chỉ báo lỗi hệ thống, lỗi nghiệp vụ (4xx khác) để component tự xử lý
  private notify(error: unknown): void {
    if (!(error instanceof HttpErrorResponse)) {
      this.feedBack.show('The server took too long to respond', 'error');
    } else if (error.status === 0) {
      this.feedBack.show('Cannot reach the server', 'error');
    } else if (error.status === 401 || error.status === 403) {
      this.feedBack.show('TMDB token is invalid or lacks permission', 'error');
    } else if (error.status >= 500) {
      this.feedBack.show('Server error, please try again later', 'error');
    }
  }
}
