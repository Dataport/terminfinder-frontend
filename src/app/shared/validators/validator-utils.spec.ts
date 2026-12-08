import { UntypedFormControl } from '@angular/forms';
import { ValidatorUtils } from './validator-utils';

const LOCALE = 'de-DE';

const pad = (value: number) => String(value).padStart(2, '0');

describe('ValidatorUtils', () => {
  describe('parseFromIsoString', () => {
    it('parses a date as local midnight', () => {
      expect(ValidatorUtils.parseFromIsoString('2026-12-07', LOCALE).toDate()).toEqual(new Date(2026, 11, 7));
    });

    it.each([
      '2026-12-07T10:15:00+01:00',
      '2026-12-07T09:15:00Z',
      '2026-07-05T10:15:00+02:00'
    ])('parses the date time %s', (input) => {
      expect(ValidatorUtils.parseFromIsoString(input, LOCALE).toDate()).toEqual(new Date(input));
    });

    it('rejects an invalid value', () => {
      expect(() => ValidatorUtils.parseFromIsoString('abc', LOCALE)).toThrow();
    });

    it('rejects null', () => {
      expect(() => ValidatorUtils.parseFromIsoString(null, LOCALE)).toThrow();
    });
  });

  describe('serializeTime', () => {
    it('formats the local time', () => {
      const input = '2026-12-07T10:15:00+01:00';
      const expected = new Date(input);
      expect(ValidatorUtils.serializeTime(ValidatorUtils.parseFromIsoString(input, LOCALE), LOCALE)).toBe(
        `${pad(expected.getHours())}:${pad(expected.getMinutes())}`
      );
    });
  });

  describe('serializeDateFromNgbDateStruct', () => {
    it('formats a valid date', () => {
      expect(ValidatorUtils.serializeDateFromNgbDateStruct({ year: 2026, month: 12, day: 7 }, LOCALE)).toBe(
        '2026-12-07'
      );
    });

    it('returns an empty string for an invalid date', () => {
      expect(ValidatorUtils.serializeDateFromNgbDateStruct({ year: 2026, month: 2, day: 31 }, LOCALE)).toBe('');
    });
  });

  describe('reformatDateString', () => {
    it('reformats a date', () => {
      expect(ValidatorUtils.reformatDateString('7.12.26', LOCALE)).toBe('2026-12-07');
    });

    it('returns an empty string for an invalid date', () => {
      expect(ValidatorUtils.reformatDateString('abc', LOCALE)).toBe('');
    });
  });

  describe('parseDateValue', () => {
    it('parses a string value', () => {
      expect(ValidatorUtils.parseDateValue(new UntypedFormControl('07.12.2026'), LOCALE).toDate()).toEqual(
        new Date(2026, 11, 7)
      );
    });

    it('rejects a non-string value', () => {
      expect(() => ValidatorUtils.parseDateValue(new UntypedFormControl({ year: 2026 }), LOCALE)).toThrow();
    });
  });
});
