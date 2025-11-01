// Валидация даты
export const DATE_FORMAT_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// Локализация
export const DEFAULT_LOCALE = 'ru-RU';
export const FALLBACK_LOCALE = 'en-US';

// Диапазон годов
export const DEFAULT_START_YEAR = 1900;
export const DEFAULT_END_YEAR = 2100;

// Календарь
export const MONTHS_IN_YEAR = 12;
export const DAYS_IN_WEEK = 7;
export const WEEKS_IN_CALENDAR = 6;
export const CALENDAR_DAYS_COUNT = WEEKS_IN_CALENDAR * DAYS_IN_WEEK;

// Форматирование дат
export const FORMAT_REFERENCE_YEAR = 2000;
export const MONDAY_REFERENCE_DATE = 3;

// Преобразование дня недели
export const SUNDAY_OFFSET = 6;

// Переводы aria-label
export const ARIA_LABELS = {
  'ru-RU': { previous: 'Предыдущий месяц', next: 'Следующий месяц' },
  'en-US': { previous: 'Previous month', next: 'Next month' },
  'fr-FR': { previous: 'Mois précédent', next: 'Mois suivant' },
};

// Языки для выбора
export const AVAILABLE_LANGUAGES = [
  { code: 'ru-RU', name: 'Русский' },
  { code: 'en-US', name: 'English' },
  { code: 'fr-FR', name: 'Français' },
];

// Результат выбора даты
export const RESULT_LABELS = {
  'ru-RU': 'Выбранная дата',
  'en-US': 'Selected date',
  'fr-FR': 'Date sélectionnée',
};

