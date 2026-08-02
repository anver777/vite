import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  // На этапе сборки (Netlify) DATABASE_URL может отсутствовать.
  // Поэтому проверяем переменную и только потом делаем запрос.
  if (!process.env.DATABASE_URL) {
    return Response.json({ ok: true, warning: "DATABASE_URL not set at build time" });
  }

  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
