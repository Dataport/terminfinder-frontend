export class ApiConstants {
  /**
   * format string of a serialized date time value to send to or read from the api
   */
  public static readonly FORMAT_DATE_TIME = 'YYYY-MM-DDTHH:mm:ssZ';

  /**
   * format string of a serialized date value to send to or read from the api
   */
  public static readonly FORMAT_DATE = 'YYYY-MM-DD';
  /**
   * format string of a serialized time value to send to or read from the api
   */
  public static readonly FORMAT_TIME = 'HH:mm:ss.SSSZ';
  /**
   * Max number of participants of an appointment
   */
  public static readonly MAX_NUMBER_OF_PARTICIPANTS_OF_APPOINTMENT = 5000;
}
