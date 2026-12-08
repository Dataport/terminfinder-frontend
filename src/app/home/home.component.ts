import { Component, isDevMode, OnInit, inject } from '@angular/core';
import { ApiVersion } from '../shared/models/api-data-v1-dto';
import { Appointment, Message, MessageType } from '../shared/models';
import { DataRepositoryService } from '../shared/services/data-service';
import { UntypedFormControl, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Logger } from '../shared/services/logging';
import { Router } from '@angular/router';
import { AppStateService } from '../shared/services/app-state/app-state.service';
import { invalidNameValidator } from '../shared/validators/invalid-name.directive';
import { ValidatorConstants } from '../shared/constants/validatorConstants';
import { environment } from '../../environments/environment';
import { UserNotification, userNotifications } from '../../userNotifications';
import dayjs from '../shared/utils/dayjs';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { AdIconsComponent } from '../shared/components/ad-icons/ad-icons.component';
import { TosComponent } from '../shared/components/tos/tos.component';
import { NgClass } from '@angular/common';
import { MessageBoxComponent } from '../shared/components/message-box/message-box.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  imports: [
    AdIconsComponent,
    FormsModule,
    ReactiveFormsModule,
    TosComponent,
    NgClass,
    MessageBoxComponent,
    TranslatePipe
  ]
})
export class HomeComponent implements OnInit {
  private readonly dataRepoService = inject(DataRepositoryService);
  private readonly appStateService = inject(AppStateService);
  private readonly logger = inject(Logger);
  private readonly router = inject(Router);
  translate = inject(TranslateService);

  localUserNotifications: Array<UserNotification> = [];
  apiVersion = '';
  buildDate = '';
  apiError: Message;
  titleForm: UntypedFormGroup;
  model: Appointment;
  derivateTitle = { value: environment.title ? environment.title : 'Terminfinder' };

  get isTosRead() {
    return this.titleForm.get('isTosRead') as UntypedFormControl;
  }

  get title() {
    return this.titleForm.get('title');
  }

  ngOnInit() {
    userNotifications.forEach((notification) => {
      if (notification.derivateTitle === 'global' || notification.derivateTitle === environment.title) {
        if (dayjs(notification.startTime).isBefore(dayjs()) && dayjs(notification.endTime).isAfter(dayjs())) {
          this.localUserNotifications.push(notification);
        }
      }
    });
    this.model = this.appStateService.getAppointment();
    this.titleForm = new UntypedFormGroup({
      title: new UntypedFormControl(this.model.title, [
        Validators.required,
        invalidNameValidator(),
        Validators.maxLength(ValidatorConstants.MAX_LENGTH_NAME)
      ]),
      isTosRead: new UntypedFormControl(false, [Validators.requiredTrue])
    });

    this.dataRepoService
      .getApiVersion()
      .then((data: ApiVersion) => {
        this.apiVersion = data.version;
        this.buildDate = data.builddate;
        this.logger.info(`API-Data: ${JSON.stringify(data)}`);
      })
      .catch((err: any) => {
        this.apiError = {
          message: this.translate.instant('errors.api.requestFailed', { error: err }),
          messageType: MessageType.ERROR
        };
      });
  }

  public isDev(): boolean {
    return isDevMode();
  }

  onSubmit() {
    this.logger.debug(`Titel-Formular abgeschickt mit den Werten: ${JSON.stringify(this.titleForm.value)}`);
    this.model.title = this.titleForm.value['title'];
    this.appStateService.updateAppointment(this.model);
    if (!this.titleForm.invalid) {
      this.router.navigate(['/create']).then();
    }
  }
}
