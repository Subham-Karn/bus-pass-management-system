import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "drizzle-kit";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(__dirname, "../../artifacts/api-server/.env") });
dotenv.config();

const url = process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL;

if (!url) {
  throw new Error("Create artifacts/api-server/.env and set SUPABASE_DATABASE_URL or DATABASE_URL");
}

const isSupabase = url.includes("supabase");
  console.log(path.resolve(__dirname, "../db/src/schema/index.ts"));
  
export default defineConfig({
  schema: "./src/schema/index.ts",
  dialect: "postgresql",
  dbCredentials: { url, ssl: isSupabase ? "require" : undefined },
});