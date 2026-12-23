import en from './locales/en';
import gu from './locales/gu';
import hi from './locales/hi';

export const LANGUAGE_STORAGE_KEY = 'kalasangam_language';

/**
 * Active UI locales. Adding Bengali, Marathi, Tamil, Telugu, etc. later
 * only requires adding a locale file in ./locales/ and registering it here.
 */
export const LOCALES = {
  en,
  gu,
  hi,
};

export const AVAILABLE_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', short: 'EN' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી', short: 'ગુ' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', short: 'हिं' },
];

export const PLANNED_LANGUAGES = [
  'Bengali',
  'Marathi',
  'Tamil',
  'Telugu',
  'Kannada',
  'Malayalam',
  'Punjabi',
  'Odia',
  'Assamese',
];

function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, part) => {
    if (acc && Object.prototype.hasOwnProperty.call(acc, part)) {
      return acc[part];
    }
    return undefined;
  }, obj);
}

/**
 * Safe translation lookup with English fallback and {var} interpolation.
 * Never returns `undefined` or raw dotted keys.
 */
export function resolveTranslation(langCode, key, vars, fallback) {
  const dict = LOCALES[langCode] || LOCALES.en;
  let value = getNestedValue(dict, key);
  if (typeof value !== 'string' && !Array.isArray(value)) {
    value = getNestedValue(LOCALES.en, key);
  }
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value !== 'string') {
    return typeof fallback === 'string' ? fallback : key.split('.').pop();
  }
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (_, token) =>
    Object.prototype.hasOwnProperty.call(vars, token) ? String(vars[token]) : ''
  );
}
