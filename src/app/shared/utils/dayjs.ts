import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import utc from 'dayjs/plugin/utc';
import 'dayjs/locale/de';

dayjs.extend(customParseFormat);
dayjs.extend(isSameOrAfter);
dayjs.extend(localizedFormat);
dayjs.extend(utc);

export type { Dayjs } from 'dayjs';
export default dayjs;

/**
 * Maps an Angular locale id like 'de-DE' to a dayjs locale key like 'de'.
 * dayjs resolves 'de-DE' to 'de' too, but then also changes the global locale.
 */
export const toDayjsLocale = (localeId: string): string => localeId.split('-')[0].toLowerCase();
