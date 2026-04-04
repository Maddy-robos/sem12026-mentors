export const MAX_CAPACITY = 40;

export const LANGUAGES = ["English", "Hindi", "Hindi+Gujarati", "Hindi+Marathi"] as const;

export const REGIONS = ["India", "USA/Canada", "UK/Europe/Africa", "Australia/NZ"] as const;

export type Language = (typeof LANGUAGES)[number];
export type Region = (typeof REGIONS)[number];
