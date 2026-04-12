import { defineConfig } from 'drizzle-kit';
import * as dotenv from "dotenv";

//load environment from .env.local 
dotenv.config({path: ".env.local"});

export default defineConfig({
  out: './db/migrations',
  schema: './db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
