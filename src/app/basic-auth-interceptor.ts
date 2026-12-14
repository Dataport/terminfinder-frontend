import { Injectable, inject } from '@angular/core';
import { HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { AppStateService } from './shared/services/app-state/app-state.service';
import { NullableUtils } from './shared/utils';
import { HttpConstants } from './shared/services/data-service';

@Injectable()
export class BasicAuthInterceptor implements HttpInterceptor {
  private readonly appStateService = inject(AppStateService);

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const appointment = this.appStateService.getAppointment();
    // if a password is set use customerId and password for basic auth
    if (appointment && !NullableUtils.isStringNullOrWhitespace(this.appStateService.getCredentials())) {
      req = req.clone({
        setHeaders: {
          Authorization: `${HttpConstants.HTTP_HEADER_BASIC_AUTHENTICATION} ${this.appStateService.getCredentials()}`
        }
      });
    }
    return next.handle(req);
  }
}
