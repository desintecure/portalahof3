import { SavedPost, AppSettings, GlossaryItem, DEFAULT_SETTINGS, DEFAULT_GLOSSARY } from '../types';

const LAST_INSTAGRAM_KEY = 'ahof_last_instagram';
const LAST_TIKTOK_KEY = 'ahof_last_tiktok';
const SETTINGS_KEY = 'ahof_app_settings';
const GLOSSARY_KEY = 'ahof_glossary';

export function getSavedPost(network: 'instagram' | 'tiktok'): SavedPost | null {
  try {
    const key = network === 'instagram' ? LAST_INSTAGRAM_KEY : LAST_TIKTOK_KEY;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Error reading saved post from localStorage', e);
    return null;
  }
}

export function savePost(network: 'instagram' | 'tiktok', post: SavedPost): void {
  try {
    const key = network === 'instagram' ? LAST_INSTAGRAM_KEY : LAST_TIKTOK_KEY;
    localStorage.setItem(key, JSON.stringify(post));
  } catch (e) {
    console.error('Error saving post to localStorage', e);
  }
}

export function clearSavedPost(network: 'instagram' | 'tiktok'): void {
  try {
    const key = network === 'instagram' ? LAST_INSTAGRAM_KEY : LAST_TIKTOK_KEY;
    localStorage.removeItem(key);
  } catch (e) {
    console.error('Error clearing saved post from localStorage', e);
  }
}

export function getAppSettings(): AppSettings {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving settings', e);
  }
}

export function getGlossary(): GlossaryItem[] {
  try {
    const data = localStorage.getItem(GLOSSARY_KEY);
    return data ? JSON.parse(data) : DEFAULT_GLOSSARY;
  } catch (e) {
    return DEFAULT_GLOSSARY;
  }
}

export function saveGlossary(glossary: GlossaryItem[]): void {
  try {
    localStorage.setItem(GLOSSARY_KEY, JSON.stringify(glossary));
  } catch (e) {
    console.error('Error saving glossary', e);
  }
}

export function clearAllAppData(): void {
  try {
    localStorage.removeItem(LAST_INSTAGRAM_KEY);
    localStorage.removeItem(LAST_TIKTOK_KEY);
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(GLOSSARY_KEY);
  } catch (e) {
    console.error('Error clearing all app data', e);
  }
}
