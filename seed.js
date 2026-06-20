// Run once: node seed.js
require("dotenv").config();
const { Client } = require("pg");
const fs = require("fs");
const path = require("path");

async function seed() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  const statements = schema
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const stmt of statements) {
    await client.query(stmt);
    process.stdout.write(".");
  }

  await client.end();
  console.log("\nDatabase seeded successfully.");
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
