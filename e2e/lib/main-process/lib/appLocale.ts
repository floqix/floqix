import type { WindowPage } from './windowPage.ts';

// The time zone and the language that the app a test starts writes dates and numbers in, whatever the
// machine's are: UTC and US English.
export class AppLocale {
  private static readonly TIME_ZONE = 'UTC';
  private static readonly LANGUAGE = 'en-US';

  // Has the main process go by the time zone, and with it each program that it starts.
  static pin() {
    process.env.TZ = AppLocale.TIME_ZONE;
  }

  // Has page write dates and numbers in both.
  static pinIn(page: WindowPage) {
    Promise.all([
      page.send('Emulation.setTimezoneOverride', { timezoneId: AppLocale.TIME_ZONE }),
      page.send('Emulation.setLocaleOverride', { locale: AppLocale.LANGUAGE }),
    ]).catch((error) => console.error(`Couldn't set the page's time zone and language: ${error}`));
  }
}
