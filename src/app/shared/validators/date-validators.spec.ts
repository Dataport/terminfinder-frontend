import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { dateValidator } from './date-validator.directive';
import { timeValidator } from './time-validator.directive';
import { dateInFutureOrTodayValidator } from './date-today-or-in-future-validator.directive';
import { suggestedDateValidator } from './suggested-date-validator.directive';
import { DateTimeGeneratorService } from '../services/generators';
import { DateUtils } from '../utils';
import { SuggestedDatesFormConstants as C } from '../../create-suggested-dates/suggested-dates-form-constants';

const LOCALE = 'de-DE';

const dateTimeGenerator = {
  now: () =>
    DateUtils.concatDateTime(
      DateUtils.parseDateFromString('2030-06-15', LOCALE),
      DateUtils.parseTimeFromString('10:00', LOCALE)
    )
} as DateTimeGeneratorService;

describe('dateValidator', () => {
  const validate = (value: unknown) => dateValidator(LOCALE)(new UntypedFormControl(value));

  it.each([
    '07.12.2026',
    '2026-12-07',
    '',
    null
  ])('accepts %s', (value) => {
    expect(validate(value)).toBeNull();
  });

  it('accepts an object value', () => {
    expect(validate({ year: 2026, month: 12, day: 7 })).toBeNull();
  });

  it.each([
    'abc',
    '31.02.2026'
  ])('rejects %s', (value) => {
    expect(validate(value)).toEqual({ invalidDate: { valid: false } });
  });
});

describe('timeValidator', () => {
  const validate = (value: unknown) => timeValidator(LOCALE)(new UntypedFormControl(value));

  it.each([
    '09:30',
    '',
    null
  ])('accepts %s', (value) => {
    expect(validate(value)).toBeNull();
  });

  it.each([
    '9:30',
    'abc'
  ])('rejects %s', (value) => {
    expect(validate(value)).toEqual({ invalidTime: { valid: false } });
  });
});

describe('dateInFutureOrTodayValidator', () => {
  const validate = (value: unknown) =>
    dateInFutureOrTodayValidator(LOCALE, dateTimeGenerator)(new UntypedFormControl(value));

  it.each([
    '15.06.2030',
    '16.06.2030',
    'abc',
    null
  ])('accepts %s', (value) => {
    expect(validate(value)).toBeNull();
  });

  it('rejects a date in the past', () => {
    expect(validate('14.06.2030')).toEqual({ invalidDateNotTodayNorInFuture: { valid: false } });
  });
});

describe('suggestedDateValidator', () => {
  const group = (
    values: Partial<{
      start: string;
      startTime: string;
      endTime: string;
      onDifferentDay: boolean;
      end: string;
      endDateEndTime: string;
    }>
  ) =>
    new UntypedFormGroup({
      [C.FORM_KEY_SUGGESTED_DATE_START_DATE]: new UntypedFormControl(values.start ?? '15.06.2030'),
      [C.FORM_KEY_SUGGESTED_DATE_START_TIME]: new UntypedFormControl(values.startTime ?? ''),
      [C.FORM_KEY_SUGGESTED_DATE_START_DATE_END_TIME]: new UntypedFormControl(values.endTime ?? ''),
      [C.FORM_KEY_SUGGESTED_DATE_SHOW_SUGGESTED_START_DATE_ON_DIFFERENT_DAY_FORM]: new UntypedFormControl(
        values.onDifferentDay ?? false
      ),
      [C.FORM_KEY_SUGGESTED_DATE_END_DATE]: new UntypedFormControl(values.end ?? null),
      [C.FORM_KEY_SUGGESTED_DATE_END_DATE_END_TIME]: new UntypedFormControl(values.endDateEndTime ?? '')
    });
  const validate = (control: UntypedFormGroup, isAdmin = false) =>
    suggestedDateValidator(LOCALE, dateTimeGenerator, isAdmin)(control);

  it.each([
    {},
    { startTime: '11:00' },
    { startTime: '11:00', endTime: '12:00' },
    { start: '16.06.2030', startTime: '09:00' },
    { startTime: '11:00', onDifferentDay: true, end: '16.06.2030', endDateEndTime: '09:00' }
  ])('accepts %o', (values) => {
    expect(validate(group(values))).toBeNull();
  });

  it.each([
    { start: '14.06.2030' },
    { startTime: '09:00' }
  ])('rejects the start %o in the past', (values) => {
    expect(validate(group(values))).toEqual({ startDateTimeInPast: { valid: false } });
  });

  it('accepts a start in the past for admins', () => {
    expect(validate(group({ start: '14.06.2030' }), true)).toBeNull();
  });

  it.each([
    { startTime: '12:00', endTime: '11:00' },
    { startTime: '12:00', endTime: '12:00' },
    { startTime: '11:00', onDifferentDay: true, end: '15.06.2030', endDateEndTime: '10:30' }
  ])('rejects the end %o before the start', (values) => {
    expect(validate(group(values))).toEqual({ startDateAfterEndDate: { valid: false } });
  });

  it('rejects an end time without start time', () => {
    expect(validate(group({ endTime: '12:00' }))).toEqual({ endTimeEnteredButNoStartTimeEntered: { valid: false } });
  });
});
