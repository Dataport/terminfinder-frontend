import { ModelTransformerService } from './model-transformer.service';
import { SuggestedDate } from '../../models';
import { SuggestedDate as ApiSuggestedDate } from '../../models/api-data-v1-dto';
import { DateUtils } from '../../utils';
import { ApiConstants } from '../../constants/apiConstants';

const LOCALE = 'de-DE';

const pad = (value: number) => String(value).padStart(2, '0');

const utcDate = (date: Date) => `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
const utcTime = (date: Date) => `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:00.000+00:00`;
const localDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const localDateTime = (date: Date) => {
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const zone = `${sign}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`;
  return `${localDate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}${zone}`;
};

// serializes like CreateSuggestedDatesComponent
const serializeDate = (value: string) =>
  DateUtils.parseDateFromString(value, LOCALE).format(ApiConstants.FORMAT_DATE_TIME);
const serializeDateTime = (date: string, time: string) =>
  DateUtils.concatDateTime(
    DateUtils.parseDateFromString(date, LOCALE),
    DateUtils.parseTimeFromString(time, LOCALE)
  ).format(ApiConstants.FORMAT_DATE_TIME);

const suggestedDate = (values: Partial<SuggestedDate>): SuggestedDate =>
  ({
    suggestedDateId: '1',
    startDate: null,
    startTime: null,
    endDate: null,
    endTime: null,
    description: null,
    hasVotings: false,
    ...values
  }) as SuggestedDate;

const apiSuggestedDate = (values: Partial<ApiSuggestedDate>): ApiSuggestedDate =>
  ({
    suggestedDateId: '1',
    startDate: null,
    startTime: null,
    endDate: null,
    endTime: null,
    description: null,
    hasVotings: false,
    ...values
  }) as ApiSuggestedDate;

describe('ModelTransformerService', () => {
  describe('transformSuggestedDateToApiSuggestedDate', () => {
    const transform = (values: Partial<SuggestedDate>) =>
      ModelTransformerService.transformSuggestedDateToApiSuggestedDate(suggestedDate(values));

    it('keeps a date without time', () => {
      expect(transform({ startDate: serializeDate('2026-12-07') })).toMatchObject({
        startDate: '2026-12-07',
        startTime: null,
        endDate: null,
        endTime: null
      });
    });

    it('keeps the end date without time', () => {
      expect(transform({ startDate: serializeDate('2026-12-07'), endDate: serializeDate('2026-12-08') })).toMatchObject(
        { startDate: '2026-12-07', startTime: null, endDate: '2026-12-08', endTime: null }
      );
    });

    it.each([
      [
        '2026-12-07',
        '10:00',
        '11:30'
      ],
      [
        '2026-07-05',
        '10:00',
        '11:30'
      ],
      [
        '2026-12-07',
        '00:30',
        '23:30'
      ]
    ])('converts %s %s - %s to UTC', (date, startTime, endTime) => {
      const [
        year,
        month,
        day
      ] = date.split('-').map(Number);
      const [
        startHour,
        startMinute
      ] = startTime.split(':').map(Number);
      const [
        endHour,
        endMinute
      ] = endTime.split(':').map(Number);
      const start = new Date(year, month - 1, day, startHour, startMinute);
      const end = new Date(year, month - 1, day, endHour, endMinute);

      expect(
        transform({
          startDate: serializeDate(date),
          startTime: serializeDateTime(date, startTime),
          endTime: serializeDateTime(date, endTime)
        })
      ).toMatchObject({
        startDate: utcDate(start),
        startTime: utcTime(start),
        endDate: utcDate(end),
        endTime: utcTime(end)
      });
    });

    it('keeps an end date without time when the start has a time', () => {
      const start = new Date(2026, 11, 7, 10, 0);

      expect(
        transform({
          startDate: serializeDate('2026-12-07'),
          startTime: serializeDateTime('2026-12-07', '10:00'),
          endDate: serializeDate('2026-12-09')
        })
      ).toMatchObject({
        startDate: utcDate(start),
        startTime: utcTime(start),
        endDate: '2026-12-09',
        endTime: null
      });
    });

    it('returns null for null', () => {
      expect(ModelTransformerService.transformSuggestedDateToApiSuggestedDate(null)).toBeNull();
    });
  });

  describe('transformApiSuggestedDateToSuggestedDate', () => {
    const transform = (values: Partial<ApiSuggestedDate>) =>
      ModelTransformerService.transformApiSuggestedDateToSuggestedDate(apiSuggestedDate(values));

    it('keeps a date without time', () => {
      expect(transform({ startDate: '2026-12-07' })).toMatchObject({
        startDate: '2026-12-07',
        startTime: null,
        endDate: null,
        endTime: null
      });
    });

    it('keeps the end date without time', () => {
      expect(transform({ startDate: '2026-12-07', endDate: '2026-12-08' })).toMatchObject({
        startDate: '2026-12-07',
        endDate: '2026-12-08'
      });
    });

    it.each([
      [
        '10:00:00.000+00:00',
        '12:34:00.000+00:00'
      ],
      [
        '10:00:00+00:00',
        '12:34:00+00:00'
      ]
    ])('converts the times %s - %s to local time', (startTime, endTime) => {
      const start = new Date(`2026-12-07T${startTime}`);
      const end = new Date(`2026-12-07T${endTime}`);

      expect(transform({ startDate: '2026-12-07', startTime, endDate: '2026-12-07', endTime })).toMatchObject({
        startDate: localDate(start),
        startTime: localDateTime(start),
        endDate: null,
        endTime: localDateTime(end)
      });
    });

    it('keeps an end date on a different day', () => {
      const start = new Date('2026-07-05T10:00:00.000+00:00');
      const end = new Date('2026-07-06T08:00:00.000+00:00');

      expect(
        transform({
          startDate: '2026-07-05',
          startTime: '10:00:00.000+00:00',
          endDate: '2026-07-06',
          endTime: '08:00:00.000+00:00'
        })
      ).toMatchObject({
        startDate: localDate(start),
        startTime: localDateTime(start),
        endDate: localDate(end),
        endTime: localDateTime(end)
      });
    });

    it('keeps an end date without time when the start has a time', () => {
      const start = new Date('2026-12-07T10:00:00.000+00:00');

      expect(
        transform({ startDate: '2026-12-07', startTime: '10:00:00.000+00:00', endDate: '2026-12-09' })
      ).toMatchObject({
        startDate: localDate(start),
        startTime: localDateTime(start),
        endDate: '2026-12-09',
        endTime: null
      });
    });

    it('returns null for null', () => {
      expect(ModelTransformerService.transformApiSuggestedDateToSuggestedDate(null)).toBeNull();
    });
  });
});
