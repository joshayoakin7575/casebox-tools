export const config = { port: Number(process.env.PORT ?? 8080), secret: process.env.BACKEND_SHARED_SECRET ?? "", databaseUrl: process.env.DATABASE_URL ?? "" };
