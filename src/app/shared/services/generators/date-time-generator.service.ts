import { Injectable } from '@angular/core';
import dayjs, { Dayjs } from '../../utils/dayjs';

@Injectable()
export class DateTimeGeneratorService {
  /** Create the current date time
   * @return {Dayjs} current date time
   */
  public now(): Dayjs {
    return dayjs();
  }
}
