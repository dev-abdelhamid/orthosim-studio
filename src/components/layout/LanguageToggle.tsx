import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

export function LanguageToggle() {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLanguage = i18n.language.startsWith('en') ? 'ar' : 'en';
    void i18n.changeLanguage(nextLanguage);
    document.documentElement.lang = nextLanguage;
    document.documentElement.dir = nextLanguage === 'ar' ? 'rtl' : 'ltr';
  };

  return (
    <Button type="button" variant="ghost" size="sm" onClick={toggleLanguage} aria-label="Change language" className="gap-2">
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span>{i18n.language.startsWith('en') ? 'العربية' : 'English'}</span>
    </Button>
  );
}