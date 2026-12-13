import fs from "fs";
import path from "path";
import {
  getSupabaseAdmin,
  getSupabasePublic,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase";
import {
  DEFAULT_UPDATES,
  UPDATE_CATEGORIES,
  type UpdateCategory,
  type UpdatePost,
} from "@/lib/updates-data";

export {
  DEFAULT_UPDATES,
  UPDATE_CATEGORIES,
  type UpdateCategory,
  type UpdatePost,
};

const SETTINGS_KEY = "updates_posts";
const LOCAL_FILE = path.join(process.cwd(), "data", "updates.json");

function isValidCategory(value: unknown): value is UpdateCategory {
  return (
    typeof value === "string" &&
    (UPDATE_CATEGORIES as readonly string[]).includes(value)
  );
}

function sanitizeUpdates(posts: unknown): UpdatePost[] {
  if (!Array.isArray(posts)) return [...DEFAULT_UPDATES];

  const seen = new Set<string>();
  const clean: UpdatePost[] = [];

  for (let i = 0; i < posts.length; i++) {
    const raw = posts[i];
    if (!raw || typeof raw !== "object") continue;

    const record = raw as Record<string, unknown>;
    const image = String(record.image ?? "").trim();
    const title = String(record.title ?? "").trim();
    if (!image || !title) continue;

    const rawId = String(record.id ?? `update-${i + 1}`).trim();
    const id = rawId || `update-${i + 1}`;
    if (seen.has(id)) continue;
    seen.add(id);

    const caption = String(record.caption ?? "").trim();
    const category: UpdateCategory = isValidCategory(record.category)
      ? record.category
      : "Happy Customers";
    const date = String(record.date ?? "").trim() || "Galle Fort";
    const location = String(record.location ?? "").trim() || "Galle Fort";
    const featured = Boolean(record.featured);

    clean.push({
      id,
      title,
      caption,
      category,
      image,
      date,
      location,
      ...(featured ? { featured: true } : {}),
    });
  }

  return clean;
}

function readLocalUpdates(): UpdatePost[] | null {
  if (!fs.existsSync(LOCAL_FILE)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(LOCAL_FILE, "utf-8"));
    return Array.isArray(parsed) ? sanitizeUpdates(parsed) : null;
  } catch {
    return null;
  }
}

function writeLocalUpdates(posts: UpdatePost[]) {
  const dir = path.dirname(LOCAL_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(posts, null, 2), "utf-8");
}

export async function getUpdates(): Promise<UpdatePost[]> {
  if (!isSupabaseConfigured()) {
    return readLocalUpdates() ?? [...DEFAULT_UPDATES];
  }

  try {
    const supabase = getSupabasePublic();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", SETTINGS_KEY)
      .maybeSingle();

    if (error) {
      console.warn("getUpdates fallback:", error.message);
      return readLocalUpdates() ?? [...DEFAULT_UPDATES];
    }

    if (!data || !Array.isArray(data.value)) {
      return readLocalUpdates() ?? [...DEFAULT_UPDATES];
    }

    const sanitized = sanitizeUpdates(data.value);
    return sanitized.length > 0 ? sanitized : [...DEFAULT_UPDATES];
  } catch {
    return readLocalUpdates() ?? [...DEFAULT_UPDATES];
  }
}

export async function setUpdates(posts: unknown): Promise<UpdatePost[]> {
  const clean = sanitizeUpdates(posts);

  if (!isSupabaseAdminConfigured()) {
    writeLocalUpdates(clean);
    return clean;
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("site_settings").upsert(
    {
      key: SETTINGS_KEY,
      value: clean,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" }
  );

  if (error) {
    throw new Error(`Failed to save updates: ${error.message}`);
  }

  return clean;
}
