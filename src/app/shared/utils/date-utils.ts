import dayjs, { Dayjs, toDayjsLocale } from './dayjs';
import { NullableUtils } from './nullable-utils';
import { ValidatorConstants } from '../constants/validatorConstants';

export class DateUtils {
  /**
   * Reset the time to midnight and return a new instance
   * @param {Dayjs} dateTime
   * @return {Dayjs} the resulting instance
   */
  public static resetTime(dateTime: Dayjs): Dayjs {
    if (NullableUtils.isObjectNullOrUndefined(dateTime)) {
      throw new Error(`Submitted value is null or undefined`);
    }
    return dateTime.startOf('day');
  }

  /**
   * Concat the date and time from two instances. If the time instance is null or undefined, the result is midnight
   * @param dateInstance
   * @param timeInstance
   * @return {Dayjs} the concatenated instance
   */
  public static concatDateTime(dateInstance: Dayjs, timeInstance: Dayjs): Dayjs {
    if (NullableUtils.isObjectNullOrUndefined(timeInstance)) {
      if (NullableUtils.isObjectNullOrUndefined(dateInstance)) {
        return null;
      } else {
        return dayjs(new Date(dateInstance.year(), dateInstance.month(), dateInstance.date()));
      }
    } else {
      return dayjs(
        new Date(
          dateInstance.year(),
          dateInstance.month(),
          dateInstance.date(),
          timeInstance.hour(),
          timeInstance.minute()
        )
      );
    }
  }

  /**
   * Parse date from string
   * @param {string} value
   * @param {string} localeId
   * @return {Dayjs} the parsed value
   */
  public static parseDateFromString(value: string, localeId: string): Dayjs {
    if (NullableUtils.isStringNullOrWhitespace(value)) {
      throw new Error(`Submitted value is null or whitespace`);
    }
    if (NullableUtils.isStringNullOrWhitespace(localeId)) {
      throw new Error(`Submitted value for localeId is null or whitespace`);
    }

    const result = dayjs(value, ValidatorConstants.FORMAT_DATE_VARIATIONS, toDayjsLocale(localeId), true);

    if (!result.isValid()) {
      throw new Error(`Submitted value ${value} is not a valid date string`);
    }
    return result;
  }

  /**
   * Parse time from string
   * @param {string} value
   * @param {string} localeId
   * @return {Dayjs} the parsed value
   */
  public static parseTimeFromString(value: string, localeId: string): Dayjs {
    if (NullableUtils.isStringNullOrWhitespace(value)) {
      throw new Error(`value ${value} is null or undefined`);
    }

    return dayjs(value, ValidatorConstants.FORMAT_TIME, toDayjsLocale(localeId), true);
  }
}
