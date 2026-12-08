import dayjs, { Dayjs, toDayjsLocale } from '../utils/dayjs';
import { ValidatorConstants } from '../constants/validatorConstants';
import { DateUtils, NullableUtils } from '../utils';
import { AbstractControl } from '@angular/forms';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

export class ValidatorUtils {
  /**
   * Serialize date or time from iso string to dayjs instance
   * @param {string} value
   * @param {string} localeId
   * @return {Dayjs} the parsed value
   */
  public static parseFromIsoString(value: string, localeId: string): Dayjs {
    if (NullableUtils.isObjectNullOrUndefined(value)) {
      throw new Error(`Submitted value for value is null or undefined`);
    }
    if (NullableUtils.isObjectNullOrUndefined(localeId)) {
      throw new Error(`Submitted value for localeId is null or undefined`);
    }

    const result = dayjs(value).locale(toDayjsLocale(localeId));
    if (!result.isValid()) {
      throw new Error(`Submitted value ${value} is not a valid date string`);
    }

    return result;
  }

  /**
   * Serialize time from dayjs instance to string
   * @param {Dayjs} value
   * @param {string} localeId
   * @return {string} the serialized value
   */
  public static serializeTime(value: Dayjs, localeId: string): string {
    if (NullableUtils.isObjectNullOrUndefined(value)) {
      throw new Error(`Submitted value for value is null or undefined`);
    }
    if (NullableUtils.isObjectNullOrUndefined(localeId)) {
      throw new Error(`Submitted value for localeId is null or undefined`);
    }
    if (!value.isValid()) {
      throw new Error(`Submitted value ${value} is an invalid dayjs instance`);
    }

    return value.locale(toDayjsLocale(localeId)).format(ValidatorConstants.FORMAT_TIME);
  }

  public static serializeDateFromNgbDateStruct(date: NgbDateStruct, localeId: string): string {
    if (NullableUtils.isObjectNullOrUndefined(date)) {
      throw new Error(`Submitted value for date is null or undefined`);
    }
    if (NullableUtils.isObjectNullOrUndefined(localeId)) {
      throw new Error(`Submitted value for localeId is null or undefined`);
    }

    try {
      return this.parseFromNgbDateStruct(date, localeId).format(ValidatorConstants.FORMAT_DATE);
    } catch (e) {
      return '';
    }
  }

  public static parseFromNgbDateStruct(date: NgbDateStruct, localeId: string): Dayjs {
    if (NullableUtils.isObjectNullOrUndefined(date)) {
      throw new Error(`Submitted value for date is null or undefined`);
    }
    if (NullableUtils.isObjectNullOrUndefined(localeId)) {
      throw new Error(`Submitted value for localeId is null or undefined`);
    }

    const result = dayjs(`${date.year}-${date.month}-${date.day}`, 'YYYY-M-D', toDayjsLocale(localeId), true).utc(true);
    if (!result.isValid()) {
      throw new Error(`Submitted date is not a valid date`);
    }

    return result;
  }

  public static reformatDateString(date: string, localeId: string): string {
    if (NullableUtils.isStringNullOrWhitespace(date)) {
      throw new Error(`Submitted value for date is null or undefined`);
    }
    if (NullableUtils.isStringNullOrWhitespace(localeId)) {
      throw new Error(`Submitted value for localeId is null or undefined`);
    }

    try {
      return DateUtils.parseDateFromString(date, localeId).format(ValidatorConstants.FORMAT_DATE);
    } catch (e) {
      return '';
    }
  }

  /***
   * parses the value of a control, without knowing if value is NgbDateStruct or string
   * @param control AbstractControl, the control to parse for its value
   * @param localeId string, the localeId that should be used while parsing
   */
  public static parseDateValue(control: AbstractControl, localeId: string): Dayjs {
    if (NullableUtils.isObjectNullOrUndefined(control)) {
      throw new Error('control is null or undefined');
    }

    const type: string = typeof control.value;
    if (type === 'string') {
      return DateUtils.parseDateFromString(control.value, localeId);
    } else {
      throw new Error('unknown input type');
    }
  }
}
