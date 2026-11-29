import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(process.cwd(), '.env.local'));
loadEnvFile(path.join(process.cwd(), '.env'));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local'
  );
  process.exit(1);
}

const dataPath = path.join(process.cwd(), 'data', 'products.json');
if (!fs.existsSync(dataPath)) {
  console.error('data/products.json not found');
  process.exit(1);
}

const products = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const BATCH_SIZE = 200;

async function main() {
  console.log(`Seeding ${products.length} products into Supabase...`);

  for (let i = 0; i < products.length; i += BATCH_SIZE) {
    const batch = products.slice(i, i + BATCH_SIZE).map((p) => ({
      id: String(p.id),
      name: p.name,
      category: p.category,
      gem: p.gem,
      metal: p.metal ?? '',
      price: Number(p.price ?? 0),
      old_price:
        p.oldPrice !== null && p.oldPrice !== undefined ? Number(p.oldPrice) : null,
      image: p.image,
      second: p.second ?? null,
      description: p.description ?? '',
      created_at: p.createdAt || new Date().toISOString(),
    }));

    const { error } = await supabase
      .from('products')
      .upsert(batch, { onConflict: 'id' });

    if (error) {
      console.error(`Batch ${i}-${i + batch.length} failed:`, error.message);
      process.exit(1);
    }

    console.log(`Upserted ${Math.min(i + BATCH_SIZE, products.length)} / ${products.length}`);
  }

  console.log('Done seeding products!');
}

main();
