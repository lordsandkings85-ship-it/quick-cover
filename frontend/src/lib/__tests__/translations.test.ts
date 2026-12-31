import { describe, expect, it } from 'vitest';
import { LANGUAGES_14 } from '../../data/extendedFeatures';
import { shouldTranslateText } from '../../components/FullSiteTranslator';
import { getCopy, hasLocalizedCopy, translateUiLabel } from '../translations';

describe('14-language i18n translations', () => {
  it('provides localized copy for every language listed in LANGUAGES_14', () => {
    for (const lang of LANGUAGES_14) {
      expect(hasLocalizedCopy(lang.code), lang.code).toBe(true);
      const copy = getCopy(lang.code);
      expect(copy.navHome.length).toBeGreaterThan(0);
      expect(copy.heroTitleHighlight.length).toBeGreaterThan(0);
      expect(copy.getQuote.length).toBeGreaterThan(0);
      if (lang.code !== 'EN') {
        expect(copy.navHome, `${lang.code} navHome should be translated`).not.toBe('Home');
        expect(copy.heroTitleHighlight, `${lang.code} heroTitleHighlight should be translated`).not.toBe('Your protection');
      }
    }
  });

  it('preserves exact English labels when EN is selected and translates common labels in other languages', () => {
    expect(translateUiLabel('Claims', 'EN')).toBe('Claims');
    expect(translateUiLabel('Claims', 'HI')).toBe('क्लेम');
    expect(translateUiLabel('Claims', 'TA')).toBe('கோரிக்கைகள்');
    expect(translateUiLabel('Claims', 'UR')).toBe('کلیمز');
  });

  it('filters non-translatable tokens in FullSiteTranslator', () => {
    expect(shouldTranslateText('Explore insurance solutions')).toBe(true);
    expect(shouldTranslateText('₹12,500')).toBe(false);
    expect(shouldTranslateText('support@quickcover.example')).toBe(false);
    expect(shouldTranslateText('https://example.com')).toBe(false);
    expect(shouldTranslateText('QuickCover')).toBe(false);
    expect(shouldTranslateText('IDV')).toBe(false);
    expect(shouldTranslateText('बीमा देखें')).toBe(false);
  });
});
