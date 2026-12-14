import { ChangeDetectorRef, Component, ElementRef, HostListener, OnInit, ViewChild, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppStateService } from '../shared/services/app-state/app-state.service';
import { DataRepositoryService } from '../shared/services/data-service';
import { Appointment as ApiAppointment, Participant as ApiParticipant } from '../shared/models/api-data-v1-dto';
import { Appointment, Message, MessageType, Participant } from '../shared/models';
import { Logger } from '../shared/services/logging';
import { NullableUtils } from '../shared/utils';
import { ModelTransformerService } from '../shared/services/transformer';
import { AppointmentStatusType } from '../shared/models/appointmentStatusType';
import { PollFormHelperService } from './poll-form-helper.service';
import { UserNotification, userNotifications } from '../../userNotifications';
import { environment } from '../../environments/environment';
import dayjs from '../shared/utils/dayjs';
import { RouteTitleService } from '../shared/services/route-title.service';
import { MessageBoxComponent } from '../shared/components/message-box/message-box.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppointmentSummaryComponent } from '../shared/components/appointment-summary/appointment-summary.component';
import { MobilePollTableComponent } from './mobile-poll-table.component';
import { SuggestedDateComponent } from '../shared/components/suggested-date/suggested-date.component';
import { NgClass } from '@angular/common';
import { AutofocusDirective } from '../shared/directives/autofocus.directive';
import { PollOptionsComponent } from '../shared/components/poll-options/poll-options.component';
import { TosComponent } from '../shared/components/tos/tos.component';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-poll',
  providers: [PollFormHelperService],
  templateUrl: './poll.component.html',
  styleUrls: ['./poll.component.scss'],
  imports: [
    MessageBoxComponent,
    FormsModule,
    ReactiveFormsModule,
    AppointmentSummaryComponent,
    MobilePollTableComponent,
    SuggestedDateComponent,
    NgClass,
    AutofocusDirective,
    PollOptionsComponent,
    TosComponent,
    TranslatePipe
  ]
})
export class PollComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly logger = inject(Logger);
  private readonly dataRepoService = inject(DataRepositoryService);
  private readonly appStateService = inject(AppStateService);
  private readonly routeTitle = inject(RouteTitleService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly translate = inject(TranslateService);
  formHelper = inject(PollFormHelperService);

  model: Appointment;
  apiError: Message;
  isAppointmentPaused: boolean;
  appointmentId: string;
  localUserNotifications: Array<UserNotification> = [];
  surveyLinkUser? = environment.surveyLinkUser;

  @ViewChild('suggestedDatesRow') suggestedDatesRow: ElementRef;
  @ViewChild('pollSummaryRow') pollSummaryRow: ElementRef;

  ngOnInit() {
    userNotifications.forEach((notification) => {
      if (notification.derivateTitle === 'global' || notification.derivateTitle === environment.title) {
        if (dayjs(notification.startTime).isBefore(dayjs()) && dayjs(notification.endTime).isAfter(dayjs())) {
          this.localUserNotifications.push(notification);
        }
      }
    });

    this.model = null;
    const id = this.route.snapshot.paramMap.get('id');
    if (NullableUtils.isObjectNullOrUndefined(id)) {
      throw new Error('id is null or undefined');
    }
    this.appointmentId = id;

    this.initModel();
  }

  public isFormInvalid(): boolean {
    if (this.formHelper.hasAddOrEditParticipantForm() && this.formHelper.getParticipantForm().invalid) {
      return true;
    } else if (this.formHelper.participantsToDelete.length === 0 && !this.formHelper.hasAddOrEditParticipantForm()) {
      return true;
    } else {
      return this.formHelper.getTosFormControl().invalid;
    }
  }

  public sendReply(): void {
    if (this.formHelper.participantsToDelete.length === 0) {
      if (!this.formHelper.hasAddOrEditParticipantForm()) {
        return;
      }
      if (this.formHelper.hasAddParticipantForm() && this.formHelper.getParticipantForm().invalid) {
        return;
      }
      if (this.formHelper.hasEditParticipantForm() && this.formHelper.getParticipantForm().invalid) {
        return;
      }
    }

    let updatedOrCreatedParticipants: Participant[];
    if (this.formHelper.hasAddOrEditParticipantForm()) {
      const updatedOrCreatedParticipant = this.formHelper.getParticipantForm().value as Participant;
      this.formHelper.lastEditedParticipant = updatedOrCreatedParticipant;
      updatedOrCreatedParticipants = [updatedOrCreatedParticipant];
    }

    this.apiError = null;
    const apiParticipantsToDelete: ApiParticipant[] = ModelTransformerService.transformParticipantsToApiParticipants(
      this.formHelper.participantsToDelete
    );
    this.logger.debug(
      `Übermittle Daten zum Löschen der Teilnehmer: ${JSON.stringify(apiParticipantsToDelete)}`,
      apiParticipantsToDelete
    );

    if (!NullableUtils.isObjectNullOrUndefined(updatedOrCreatedParticipants)) {
      const apiParticipants: ApiParticipant[] =
        ModelTransformerService.transformParticipantsToApiParticipants(updatedOrCreatedParticipants);
      this.logger.debug(
        `Übermittle Daten zum Erstellen/Aktualisieren der Teilnehmer: ${JSON.stringify(apiParticipants)}`,
        apiParticipants
      );

      this.dataRepoService
        .createOrUpdateVotingsAndDeleteParticipantsById(
          this.model.appointmentId,
          apiParticipants,
          apiParticipantsToDelete
        )
        .then((result: Participant[]) => {
          this.logger.debug(
            `Daten der Teilnehmer erfolgreich versendet - Rückgabe von der API ist: ${JSON.stringify(result)}`,
            result
          );
          const lastEdited = this.formHelper.lastEditedParticipant;
          if (lastEdited && NullableUtils.isObjectNullOrUndefined(lastEdited.participantId)) {
            const knownIds = new Set(this.model.participants?.map((participant) => participant.participantId));
            lastEdited.participantId = result?.find(
              (participant) => !knownIds.has(participant.participantId)
            )?.participantId;
          }
          this.formHelper.deleteParticipantForm();
          this.initModel();
        })
        .catch((err: string) => {
          this.apiError = {
            message: `Fehler beim Abschicken der Daten zum Server: ${err}`,
            messageType: MessageType.ERROR
          };
        });
    } else {
      this.dataRepoService
        .deleteParticipantsOfAppointmentById(this.model.appointmentId, apiParticipantsToDelete)
        .then(() => {
          this.logger.debug(`Löschung der Teilnehmer erfolgreich durchgeführt`);
          this.formHelper.deleteParticipantForm();
          this.initModel();
        })
        .catch((err: string) => {
          this.apiError = {
            message: `Fehler beim Abschicken der Daten zum Server: ${err}`,
            messageType: MessageType.ERROR
          };
        });
    }
  }

  navigate(link: string): void {
    const anchor = document.createElement('a');
    anchor.href = link;
    anchor.rel = 'noopener noreferrer';
    anchor.target = '_blank';
    anchor.click();
  }

  private initModel(): void {
    this.model = null;
    this.formHelper.participantsToDelete = [];
    this.dataRepoService
      .readAppointmentById(this.appointmentId)
      .then((data: ApiAppointment) => {
        this.logger.debug(`Abstimmung empfangen mit den Werten: ${JSON.stringify(data)}`, data);
        this.model = ModelTransformerService.transformApiAppointmentToAppointment(data);
        this.formHelper.appointment = this.model;
        if (
          !NullableUtils.isObjectNullOrUndefined(this.formHelper.appointment.participants) &&
          this.formHelper.appointment.participants.length > 0
        ) {
          // pre-select a participant in the select-box
          const selectedParticipantId = this.formHelper.lastEditedParticipant?.participantId;
          // pre-select the recently edited participant, otherwise the first existing participant
          if (
            NullableUtils.isObjectNullOrUndefined(selectedParticipantId) ||
            !this.formHelper.appointment.participants.some((value) => value.participantId === selectedParticipantId)
          ) {
            this.formHelper.selectFirstParticipant();
          } else {
            this.formHelper.selectParticipant(selectedParticipantId);
          }
        }
        this.isAppointmentPaused = this.model.status === AppointmentStatusType.Paused;
        if (this.isAppointmentPaused) {
          this.formHelper.getTosFormControl().disable();
        } else {
          this.formHelper.getTosFormControl().enable();
        }
        this.appStateService.updateAppointment(this.model);
        this.routeTitle.setTitle('poll.answer', this.model.name);

        this.setStickyHeaderTop();
      })
      .catch((err: any) => {
        this.apiError = {
          message: this.translate.instant('errors.api.requestFailed', { error: err }),
          messageType: MessageType.ERROR
        };
        this.routeTitle.setTitle('poll.answer');
      });
  }

  @HostListener('window:resize')
  protected onResize(): void {
    this.setStickyHeaderTop();
  }

  private setStickyHeaderTop(): void {
    this.changeDetector.detectChanges();
    if (!this.suggestedDatesRow || !this.pollSummaryRow) return;

    const headerHeight = this.suggestedDatesRow.nativeElement.offsetHeight ?? 0;
    if (headerHeight === 0) return;

    this.pollSummaryRow.nativeElement.style.top = headerHeight + 'px';
  }
}
