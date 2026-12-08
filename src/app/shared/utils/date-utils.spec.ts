import { DateUtils } from './date-utils';

const LOCALE = 'de-DE';

const today = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

describe('DateUtils', () => {
  describe('parseDateFromString', () => {
    it.each([
      '2026-12-07',
      '07.12.2026',
      '07.12.26',
      '7.12.2026',
      '7.12.26'
    ])('parses %s as local midnight', (input) => {
      expect(DateUtils.parseDateFromString(input, LOCALE).toDate()).toEqual(new Date(2026, 11, 7));
    });

    it.each([
      '07.1.2027',
      '07.1.27',
      '7.1.2027',
      '7.1.27'
    ])('parses %s with a single-digit month', (input) => {
      expect(DateUtils.parseDateFromString(input, LOCALE).toDate()).toEqual(new Date(2027, 0, 7));
    });

    it.each([
      [
        '1.1.68',
        2068
      ],
      [
        '1.1.69',
        1969
      ]
    ])('maps the two-digit year of %s to %i', (input, year) => {
      expect(DateUtils.parseDateFromString(input, LOCALE).toDate()).toEqual(new Date(year, 0, 1));
    });

    it.each([
      '2026-12-7',
      '31.02.2026',
      '2026/12/07',
      '07.12.2026 12:00',
      'abc'
    ])('rejects %s', (input) => {
      expect(() => DateUtils.parseDateFromString(input, LOCALE)).toThrow();
    });

    it('rejects whitespace', () => {
      expect(() => DateUtils.parseDateFromString(' ', LOCALE)).toThrow();
    });
  });

  describe('parseTimeFromString', () => {
    it('parses HH:mm on the current day', () => {
      const result = DateUtils.parseTimeFromString('09:30', LOCALE);
      expect(result.isValid()).toBe(true);
      expect(result.format('YYYY-MM-DD HH:mm:ss')).toBe(`${today()} 09:30:00`);
    });

    it.each([
      '9:30',
      '25:00',
      '09:60',
      '09:30:00',
      'abc'
    ])('returns an invalid value for %s', (input) => {
      expect(DateUtils.parseTimeFromString(input, LOCALE).isValid()).toBe(false);
    });

    it('rejects an empty value', () => {
      expect(() => DateUtils.parseTimeFromString('', LOCALE)).toThrow();
    });
  });

  describe('concatDateTime', () => {
    const date = (value: string) => DateUtils.parseDateFromString(value, LOCALE);
    const time = (value: string) => DateUtils.parseTimeFromString(value, LOCALE);

    it('returns null without date and time', () => {
      expect(DateUtils.concatDateTime(null, null)).toBeNull();
    });

    it('returns local midnight without time', () => {
      expect(DateUtils.concatDateTime(date('2026-12-07'), null).toDate()).toEqual(new Date(2026, 11, 7));
    });

    it.each([
      [
        '2026-12-07',
        new Date(2026, 11, 7, 9, 30)
      ],
      [
        '2026-07-05',
        new Date(2026, 6, 5, 9, 30)
      ]
    ])('combines %s with the time', (dateValue, expected) => {
      expect(DateUtils.concatDateTime(date(dateValue), time('09:30')).toDate()).toEqual(expected);
    });
  });

  describe('resetTime', () => {
    it('resets the time to midnight', () => {
      const result = DateUtils.resetTime(DateUtils.parseTimeFromString('09:30', LOCALE));
      expect(result.format('YYYY-MM-DD HH:mm:ss.SSS')).toBe(`${today()} 00:00:00.000`);
    });
  });
});
