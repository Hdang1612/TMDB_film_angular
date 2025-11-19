import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, tap, throwError, timeout } from 'rxjs';
import { environment } from 'src/environments/environment';
export const DEFAULT_TIMEOUT = 30000;
@Injectable()
export class AthInterceptor implements HttpInterceptor {
  constructor() {}
  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const authToken = environment.apiKey;
    const authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${authToken}`),
    });
    return next.handle(authReq).pipe(
      timeout(DEFAULT_TIMEOUT),
      tap({
        next: (event) => {
          // log hoặc xử lý response nếu cần
          // console.log('✅ Response received');
        },
        error: (error: HttpErrorResponse) => {
          // console.error('❌ HTTP error:', error.message);
        },
      })
      // catchError((error: HttpErrorResponse) => {
      //   if (error.status === 401) {
      //     // Nếu là login / refresh mà vẫn 401 thì khỏi refresh nữa
      //     if (
      //       req.url.includes('/auth/login') ||
      // req.url.includes('/auth/refresh')
      //     ) {
      //       this.handleAuthError();
      //       return throwError(() => error);
      //     }

      //     return this.handle401Error(authReq, next);
      //   } else if (error.status === 403) {
      //     this.toast.error('Bạn không có quyền truy cập');
      //   } else if (error.status >= 500) {
      //     this.toast.error('Lỗi hệ thống, vui lòng thử lại sau');
      //   }
      //   return throwError(() => error);
      // })
    );
  }
}
