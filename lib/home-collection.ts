import fs from 'fs';
import path from 'path';
import {
  getSupabaseAdmin,
  getSupabasePublic,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase';

export const DEFAULT_HOME_COLLECTION_IDS = [
  '637',
  '1046',
  '639',
  '623',
  '645',
  '1051',
  '672',
  '1050',
];

const SETTINGS_KEY = 'home_collection';
const LOCAL_FILE = path.join(process.cwd(), 'data', 'home-collection.json');

function sanitizeIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [...DEFAULT_HOME_COLLECTION_IDS];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const item of ids) {
    const id = String(item ?? '').trim();
    if (id && !seen.has(id)) {
      seen.add(id);
      clean.push(id);
    }
  }
  return clean;
}

function readLocalIds(): string[] | null {
  if (!fs.existsSync(LOCAL_FILE)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf-8'));
    return Array.isArray(parsed) ? sanitizeIds(parsed) : null;
  } catch {
    return null;
  }
}

function writeLocalIds(ids: string[]) {
  const dir = path.dirname(LOCAL_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(ids, null, 2), 'utf-8');
}

export async function getHomeCollectionIds(): Promise<string[]> {
  if (!isSupabaseConfigured()) {
    return readLocalIds() ?? [...DEFAULT_HOME_COLLECTION_IDS];
  }

  try {
    const supabase = getSupabasePublic();
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', SETTINGS_KEY)
      .maybeSingle();

    if (error) {
      // Gracefully fall back if site_settings table hasn't been created yet
      console.warn('getHomeCollectionIds fallback:', error.message);
      return readLocalIds() ?? [...DEFAULT_HOME_COLLECTION_IDS];
    }

    if (!data || !Array.isArray(data.value)) {
      return [...DEFAULT_HOME_COLLECTION_IDS];
    }

    return sanitizeIds(data.value);
  } catch {
    return [...DEFAULT_HOME_COLLECTION_IDS];
  }
}

export async function setHomeCollectionIds(ids: unknown): Promise<string[]> {
  const clean = sanitizeIds(ids);

  if (!isSupabaseAdminConfigured()) {
    writeLocalIds(clean);
    return clean;
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('site_settings').upsert(
    {
      key: SETTINGS_KEY,
      value: clean,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' }
  );

  if (error) {
    throw new Error(`Failed to save home collection: ${error.message}`);
  }

  return clean;
}
