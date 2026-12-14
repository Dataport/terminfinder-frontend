import { Directive, forwardRef, LOCALE_ID, inject } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, Validator, ValidatorFn } from '@angular/forms';
import { ValidatorUtils } from './validator-utils';
import { DateTimeGeneratorService } from '../services/generators';
import { Dayjs } from 'dayjs';
import { DateUtils } from '../utils';
import { SuggestedDatesFormConstants } from '../../create-suggested-dates/suggested-dates-form-constants';

export function suggestedDateValidator(
  localeId: string,
  dateTimeGenerator: DateTimeGeneratorService,
  isAdmin: boolean = false
): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const startDateControl = control.get(SuggestedDatesFormConstants.FORM_KEY_SUGGESTED_DATE_START_DATE);
    const startTimeControl = control.get(SuggestedDatesFormConstants.FORM_KEY_SUGGESTED_DATE_START_TIME);
    const hasEndDateOnDifferentDay = control.get(
      SuggestedDatesFormConstants.FORM_KEY_SUGGESTED_DATE_SHOW_SUGGESTED_START_DATE_ON_DIFFERENT_DAY_FORM
    ).value as boolean;
    const endTimeControl = hasEndDateOnDifferentDay
      ? control.get(SuggestedDatesFormConstants.FORM_KEY_SUGGESTED_DATE_END_DATE_END_TIME)
      : control.get(SuggestedDatesFormConstants.FORM_KEY_SUGGESTED_DATE_START_DATE_END_TIME);
    const endDateControl = control.get(SuggestedDatesFormConstants.FORM_KEY_SUGGESTED_DATE_END_DATE);

    if (startDateControl.invalid || startTimeControl.invalid || endTimeControl.invalid) {
      return null;
    }

    let startTime: Dayjs;
    try {
      startTime = DateUtils.parseTimeFromString(startTimeControl.value, localeId);
    } catch (e) {
      startTime = null;
    }

    let endTime: Dayjs;
    try {
      endTime = DateUtils.parseTimeFromString(endTimeControl.value, localeId);
    } catch (e) {
      endTime = null;
    }

    if (startTime === null && endTime !== null) {
      return { endTimeEnteredButNoStartTimeEntered: { valid: false } };
    }

    let startDate: Dayjs;
    try {
      startDate = ValidatorUtils.parseDateValue(startDateControl, localeId);
    } catch (e) {
      startDate = null;
    }

    let endDate: Dayjs;
    try {
      endDate = ValidatorUtils.parseDateValue(endDateControl, localeId);
    } catch (e) {
      endDate = null;
    }

    const startDateTime: Dayjs = DateUtils.concatDateTime(startDate, startTime);
    const endDateTime: Dayjs = DateUtils.concatDateTime(
      endDate === null ? startDate : endDate,
      endTime === null ? startTime : endTime
    );

    const now: Dayjs = dateTimeGenerator.now();
    const isStartDateTimeSameDayOrSameOrAfterCurrentDateTime =
      startTime !== null
        ? startDateTime.isSameOrAfter(now)
        : startDate?.isSame(now, 'day') || startDate?.isSameOrAfter(now);
    if (!isAdmin && !isStartDateTimeSameDayOrSameOrAfterCurrentDateTime) {
      return { startDateTimeInPast: { valid: false } };
    }
    const isStartDateAfterEndDate =
      endTime !== null || (hasEndDateOnDifferentDay && endDate !== null)
        ? startDateTime.isSameOrAfter(endDateTime)
        : false;
    if (isStartDateAfterEndDate) {
      return { startDateAfterEndDate: { valid: false } };
    }

    return null;
  };
}

@Directive({
  selector: '[appValidateSuggestedDate][ngModel],[appValidateSuggestedDate][formControl]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => SuggestedDateValidatorDirective),
      multi: true
    }
  ]
})
export class SuggestedDateValidatorDirective implements Validator {
  private readonly localeId = inject(LOCALE_ID);
  private readonly dateTimeGenerator = inject(DateTimeGeneratorService);

  validate(control: AbstractControl): { [key: string]: any } | null {
    return suggestedDateValidator(this.localeId, this.dateTimeGenerator)(control);
  }
}
