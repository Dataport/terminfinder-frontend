import { Component, OnInit, inject } from '@angular/core';
import './operators';
import { environment } from '../environments/environment';
import { Logger } from './shared/services/logging';
import { Title } from '@angular/platform-browser';
import { LocalStorageService } from './shared/services/data-service/local-storage.service';
import { LocaleService } from './shared/services/locale/locale.service';
import { NullableUtils } from './shared/utils';
import { ColorsService } from './shared/services/colors.service';
import { StringTransformService } from './shared/services/string-transform.service';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';
import { ComboboxComponent } from './shared/components/combobox/combobox.component';
import { NgbToast } from '@ng-bootstrap/ng-bootstrap';
import { FooterComponent } from './shared/components/footer/footer.component';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [
    RouterLink,
    NgOptimizedImage,
    ComboboxComponent,
    NgbToast,
    RouterOutlet,
    FooterComponent,
    TranslatePipe
  ]
})
export class AppComponent implements OnInit {
  localeService = inject(LocaleService);
  translateService = inject(TranslateService);
  private readonly logger = inject(Logger);
  private readonly titleService = inject(Title);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly colorsService = inject(ColorsService);
  private readonly stringTransformService = inject(StringTransformService);

  protected readonly NullableUtils = NullableUtils;

  connectionError = false;
  headlineHome = environment.title;

  ngOnInit(): void {
    this.logger.debug('ENV: ', environment);
    this.titleService.setTitle(environment.title);

    const lang = this.localStorageService.get('language');
    this.logger.debug('LANG: ', lang);

    this.translateService.onLangChange.subscribe({
      next: (lang) => {
        this.connectionError = Object.keys(lang.translations).length == 0;
      }
    });
    this.localeService.initLanguage(lang);

    this.colorsService.replaceCSSColorFromEnv(this.stringTransformService.decode(environment.colors));
    this.colorsService.replaceCSSColorsFromCookies();
  }
}
