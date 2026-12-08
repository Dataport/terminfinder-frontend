import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Appointment } from '../../models';
import { NullableUtils } from '../../utils';
import { AppStateService } from '../app-state/app-state.service';
import { Appointment as ApiAppointment } from '../../models/api-data-v1-dto';
import { ModelTransformerService } from '../transformer';
import { DataRepositoryService } from '../data-service';
import { Logger } from '../logging';

export interface AppointmentResolverResult {
  appointment: Appointment | null;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AppointmentResolverService {
  private readonly appStateService = inject(AppStateService);
  private readonly dataRepoService = inject(DataRepositoryService);
  private readonly logger = inject(Logger);

  model: Appointment;

  resolve(route: ActivatedRouteSnapshot): Promise<AppointmentResolverResult> | Observable<never> {
    this.model = this.appStateService.getAppointment();
    const adminId = route.paramMap.get('adminId');
    if (NullableUtils.isObjectNullOrUndefined(adminId)) {
      throw new Error('adminId is null or undefined');
    }
    return this.getAppointment(adminId);
  }

  private getAppointment(adminId: string): Promise<AppointmentResolverResult> {
    return this.dataRepoService
      .readAppointmentByAdminId(adminId)
      .then((data: ApiAppointment) => {
        this.logger.debug(`Umfrage mittels AdminId empfangen mit den Werten: ${JSON.stringify(data)}`, data);
        return { appointment: ModelTransformerService.transformApiAppointmentToAppointment(data) };
      })
      .catch((err: any) => {
        this.logger.error(`Fehler beim Ermitteln der Daten von der API: ${err}`);
        return { appointment: null, error: err?.message ?? String(err) };
      });
  }
}
