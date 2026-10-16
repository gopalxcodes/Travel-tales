import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schemaPath = path.join(__dirname, '..', 'db', 'migrations', '001_initial_schema.sql');
const seedPath = path.join(__dirname, '..', 'db', 'seeds', '001_sample_destinations.sql');

function runTests() {
  console.log('🧪 Running TravelTales Phase 3 Schema Verification Tests...\n');
  let failures = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ ${message}`);
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failures++;
    }
  }

  // 1. Files exist
  assert(fs.existsSync(schemaPath), '001_initial_schema.sql exists');
  assert(fs.existsSync(seedPath), '001_sample_destinations.sql exists');

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const seedSql = fs.readFileSync(seedPath, 'utf8');

  // 2. No secrets or credentials
  assert(!schemaSql.includes('sb_publishable_') && !schemaSql.includes('sb_secret_'), 'Schema SQL contains no API keys');
  assert(!seedSql.includes('sb_publishable_') && !seedSql.includes('sb_secret_'), 'Seed SQL contains no API keys');

  // 3. Table definitions
  const requiredTables = [
    'public.profiles',
    'public.destinations',
    'public.trips',
    'public.itinerary_activities',
    'public.favorites',
    'public.reviews'
  ];

  requiredTables.forEach(table => {
    assert(schemaSql.includes(`CREATE TABLE IF NOT EXISTS ${table}`), `Schema declares table ${table}`);
  });

  // 4. Row Level Security (RLS) enabled on all 6 tables
  requiredTables.forEach(table => {
    assert(schemaSql.includes(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;`), `RLS enabled on ${table}`);
  });

  // 5. Anti-impersonation and ownership policies
  assert(schemaSql.includes('auth.uid() = id'), 'Profiles policies check auth.uid() = id');
  assert(schemaSql.includes('auth.uid() = user_id'), 'Trips and favorites policies check auth.uid() = user_id');
  assert(schemaSql.includes('EXISTS (SELECT 1 FROM public.trips WHERE trips.id = itinerary_activities.trip_id'), 'Activities verify trip ownership');
  assert(schemaSql.includes('is_published = TRUE'), 'Destinations allow public select only when published');

  // 6. Foreign key integrity
  assert(schemaSql.includes('REFERENCES auth.users(id) ON DELETE CASCADE'), 'Profiles reference auth.users(id)');
  assert(schemaSql.includes('REFERENCES public.profiles(id) ON DELETE CASCADE'), 'Trips reference public.profiles(id)');
  assert(schemaSql.includes('REFERENCES public.trips(id) ON DELETE CASCADE'), 'Activities reference public.trips(id)');

  // 7. Performance indexes
  assert(schemaSql.includes('idx_destinations_state'), 'Index on destinations state');
  assert(schemaSql.includes('idx_trips_user_id'), 'Index on trips user_id');
  assert(schemaSql.includes('idx_activities_trip_id'), 'Index on activities trip_id');
  assert(schemaSql.includes('idx_favorites_user_dest'), 'Index on favorites compound lookup');

  // 8. Sample destination seed checks
  const requiredDestinations = ['mathura', 'jaipur', 'rishikesh', 'munnar'];
  requiredDestinations.forEach(dest => {
    assert(seedSql.includes(`'${dest}'`), `Seed dataset includes destination '${dest}'`);
  });

  assert(seedSql.includes('price_disclaimer'), 'Seed dataset includes price disclaimers');
  assert(seedSql.includes('indicative planning estimates and not real-time quotes'), 'Seed dataset contains explicit disclaimer text');
  assert(seedSql.includes('ON CONFLICT (id) DO UPDATE SET'), 'Seed SQL is idempotent via ON CONFLICT DO UPDATE');

  console.log(`\n=================================================`);
  if (failures === 0) {
    console.log('🎉 All 21 schema verification checks passed cleanly!');
    if (!process.env.VITEST) {
      process.exitCode = 0;
    }
  } else {
    console.error(`💥 ${failures} verification checks failed.`);
    process.exit(1);
  }
}

runTests();
