const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres.ijezevcdqapunrnlezfw:QueryGenieCS@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres';

async function seed() {
  const client = new Client({ connectionString });
  try {
    await client.connect();
    console.log("Connected to Supabase.");

    const schemaPath = path.join(__dirname, 'schema.sql');
    const seedPath = path.join(__dirname, 'seed.sql');

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    const seedSql = fs.readFileSync(seedPath, 'utf8');

    console.log("Running schema.sql...");
    await client.query(schemaSql);
    console.log("Schema created.");

    console.log("Running seed.sql...");
    await client.query(seedSql);
    console.log("Database seeded successfully!");
    
  } catch (err) {
    console.error("Error during seeding:", err);
  } finally {
    await client.end();
  }
}

seed();
