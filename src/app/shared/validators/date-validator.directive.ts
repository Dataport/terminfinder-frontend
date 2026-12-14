import { Directive, forwardRef, LOCALE_ID, inject } from '@angular/core';
import { NG_VALIDATORS, UntypedFormControl, Validator, ValidatorFn } from '@angular/forms';
import dayjs, { toDayjsLocale } from '../utils/dayjs';
import { NullableUtils } from '../utils';
import { ValidatorConstants } from '../constants/validatorConstants';

export function dateValidator(localeId: string): ValidatorFn {
  return (control: UntypedFormControl) => {
    const type = typeof control.value;
    let isValid: boolean;
    if (type === 'object') {
      isValid = true;
    } else {
      isValid = !NullableUtils.isStringNullOrEmpty(control.value)
        ? dayjs(control.value, ValidatorConstants.FORMAT_DATE_VARIATIONS, toDayjsLocale(localeId), true).isValid()
        : true;
    }
    return isValid
      ? null
      : {
          invalidDate: {
            valid: false
          }
        };
  };
}

@Directive({
  selector: '[appValidateDate][ngModel],[appValidateDate][formControl]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => DateValidatorDirective),
      multi: true
    }
  ]
})
export class DateValidatorDirective implements Validator {
  private readonly localeId = inject(LOCALE_ID);

  validator: Function;

  constructor() {
    this.validator = dateValidator(this.localeId);
  }

  validate(c: UntypedFormControl) {
    return this.validator(c);
  }
}
