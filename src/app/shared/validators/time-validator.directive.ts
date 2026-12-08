import { Directive, forwardRef, LOCALE_ID, inject } from '@angular/core';
import { NG_VALIDATORS, UntypedFormControl, Validator, ValidatorFn } from '@angular/forms';
import { DateUtils, NullableUtils } from '../utils';

export function timeValidator(localeId: string): ValidatorFn {
  return (control: UntypedFormControl) => {
    let isValid = !NullableUtils.isStringNullOrEmpty(control.value);

    if (isValid) {
      try {
        isValid = DateUtils.parseTimeFromString(control.value, localeId).isValid();
      } catch (e) {
        isValid = false;
      }
    } else {
      // pass for undefined or null value
      isValid = true;
    }

    return isValid
      ? null
      : {
          invalidTime: {
            valid: false
          }
        };
  };
}

@Directive({
  selector: '[appValidateTime][ngModel],[appValidateTime][formControl]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => TimeValidatorDirective),
      multi: true
    }
  ]
})
export class TimeValidatorDirective implements Validator {
  private readonly localeId = inject(LOCALE_ID);

  validator: Function;

  constructor() {
    this.validator = timeValidator(this.localeId);
  }

  validate(c: UntypedFormControl) {
    return this.validator(c);
  }
}
