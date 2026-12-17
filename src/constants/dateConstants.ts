export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const CURRENT_YEAR = new Date().getFullYear();
export const MAX_YEAR = CURRENT_YEAR + 100;

export const YEARS = Array.from(
  { length: MAX_YEAR - CURRENT_YEAR + 1 },
  (_, i) => String(CURRENT_YEAR + i),
);

export const getDaysInMonth = (month: number, year: number) =>
  new Date(year, month, 0).getDate();

export const isValidDate = (d: unknown): d is Date =>
  d instanceof Date && !isNaN(d.getTime());

export const ITEM_HEIGHT = 48;
export const DROPDOWN_MAX_HEIGHT = 320;