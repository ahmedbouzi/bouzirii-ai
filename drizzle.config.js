export default {
  dialect: "postgresql",
  schema: "./utils/db/schema.ts",
  out: "./drizzle",

  dbCredentials: {
    url: 'postgresql://neondb_owner:npg_ShOvTHj7ANs3@ep-dry-sea-advzyrlc-pooler.c-2.us-east-1.aws.neon.tech/smsg-ai?sslmode=require&channel_binding=require',
    connectionString:
      'postgresql://neondb_owner:npg_ShOvTHj7ANs3@ep-dry-sea-advzyrlc-pooler.c-2.us-east-1.aws.neon.tech/smsg-ai?sslmode=require&channel_binding=require',
  },
};