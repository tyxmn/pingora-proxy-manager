import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';

interface Language {
  code: string;
  name: string;
  flag: string;
  nativeName: string;
}

const SUPPORTED_LANGUAGES: readonly Language[] = [
  { code: 'en', name: 'English', flag: '🇬🇧', nativeName: 'English' },
  { code: 'th', name: 'Thai', flag: '🇹🇭', nativeName: 'ไทย' },
  { code: 'it', name: 'Italian', flag: '🇮🇹', nativeName: 'Italiano' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷', nativeName: '한국어' },
] as const;

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  const handleLanguageChange = (langCode: string) => {
    i18n.changeLanguage(langCode);
    localStorage.setItem('i18nextLng', langCode);
  };

  const activeCode = (i18n.resolvedLanguage || i18n.language || 'en').split('-')[0];
  const currentLanguage =
    SUPPORTED_LANGUAGES.find((lang) => lang.code === activeCode) || SUPPORTED_LANGUAGES[0];

  return (
    <Select value={currentLanguage.code} onValueChange={handleLanguageChange}>
      <SelectTrigger
        className="w-auto h-8 px-2.5 gap-1.5 border border-transparent bg-transparent text-muted-foreground hover:text-foreground hover:bg-accent focus:ring-0 focus:ring-offset-0 transition-colors"
        aria-label={t('app.selectLanguage')}
      >
        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="text-xs font-medium uppercase tracking-wide">{currentLanguage.code}</span>
      </SelectTrigger>

      <SelectContent align="end">
        {SUPPORTED_LANGUAGES.map((lang) => (
          <SelectItem key={lang.code} value={lang.code}>
            <span className="flex items-center gap-2">
              <span role="img" aria-label={lang.name}>
                {lang.flag}
              </span>
              <span>{lang.nativeName}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
