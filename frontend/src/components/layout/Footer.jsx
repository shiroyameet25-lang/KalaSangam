import { Link } from 'react-router-dom';
import { Globe, Heart, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useLanguage } from '../../hooks/useLanguage';

export function Footer() {
  const { t, setLanguage, language } = useLanguage();

  const columns = [
    {
      heading: t('footer.platform'),
      links: [
        { label: t('nav.dashboard'), to: '/dashboard' },
        { label: t('nav.addProduct'), to: '/add-product' },
        { label: t('nav.aiImageStudio'), to: '/ai-image-studio' },
        { label: t('nav.cataloger'), to: '/auto-cataloger' },
        { label: t('nav.pricing'), to: '/pricing-assistant' },
      ],
    },
    {
      heading: t('footer.discover'),
      links: [
        { label: t('nav.marketplace'), to: '/marketplace' },
        { label: t('nav.features'), to: '/#features' },
        { label: t('nav.about'), to: '/#about' },
        { label: t('nav.profile'), to: '/artisan/meera-devi' },
      ],
    },
  ];

  const langChoices = [
    { code: 'en', label: 'English (IN)' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
    { code: 'hi', label: 'हिन्दी (Hindi)' },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#1E1A16] text-[#FAF7F2]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#B8502C]/12 blur-3xl"
      />
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo inverted size="lg" />
            <p className="mt-5 max-w-sm text-[15px] leading-[1.7] text-[#FAF7F2]/68">
              {t('footer.tagline')}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-[#FAF7F2]/65">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FAF7F2]/15 bg-[#FAF7F2]/5 px-3 py-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#DFB97E]" />
                {t('footer.fairPricingBadge')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FAF7F2]/15 bg-[#FAF7F2]/5 px-3 py-1.5">
                <Globe className="h-3.5 w-3.5 text-[#DFB97E]" />
                {t('footer.languagesBadge')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8 lg:pl-12">
            {columns.map((column) => (
              <div key={column.heading}>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#DFB97E]">
                  {column.heading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-[#FAF7F2]/68 transition hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#DFB97E]">
                {t('footer.languages')}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {langChoices.map((choice) => (
                  <li key={choice.code}>
                    <button
                      type="button"
                      onClick={() => setLanguage(choice.code)}
                      className={`text-sm transition cursor-pointer ${
                        language === choice.code
                          ? 'font-semibold text-[#F6E3C6]'
                          : 'text-[#FAF7F2]/68 hover:text-white'
                      }`}
                    >
                      {choice.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#FAF7F2]/10 pt-8 text-xs text-[#FAF7F2]/55 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#DFB97E]" />
              {t('footer.indiaNote')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#DFB97E]" />
              hello@kalasangam.example
            </span>
          </div>
          <p className="inline-flex items-center gap-1.5">
            © {new Date().getFullYear()} KalaSangam · {t('footer.copyright')}
            <Heart className="h-3 w-3 fill-[#C9603B] text-[#C9603B]" aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  );
}
