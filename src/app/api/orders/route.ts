import { getDb } from "@/db";
import { orders, type OrderItem } from "@/db/schema";

export const dynamic = "force-dynamic";

type IncomingItem = {
  id?: unknown;
  name?: unknown;
  price?: unknown;
  quantity?: unknown;
  portion?: unknown;
};

function normalizeItems(value: unknown): OrderItem[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 30) return null;

  const items: OrderItem[] = [];
  for (const item of value as IncomingItem[]) {
    const id = typeof item.id === "string" ? item.id.slice(0, 80) : "";
    const name = typeof item.name === "string" ? item.name.slice(0, 140) : "";
    const price = typeof item.price === "number" ? item.price : 0;
    const quantity = typeof item.quantity === "number" ? item.quantity : 0;
    const portion = typeof item.portion === "string" ? item.portion.slice(0, 60) : "";

    if (!id || !name || !portion || !Number.isInteger(price) || price < 1 || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return null;
    }

    items.push({ id, name, price, quantity, portion });
  }

  return items;
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return Response.json({ message: "Сервис заказов временно недоступен" }, { status: 503 });
  }

  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return Response.json({ message: "Некорректные данные заказа" }, { status: 400 });
    }

    const payload = body as { customerName?: unknown; phone?: unknown; comment?: unknown; items?: unknown };
    const customerName = typeof payload.customerName === "string" ? payload.customerName.trim().slice(0, 120) : "";
    const phone = typeof payload.phone === "string" ? payload.phone.trim().slice(0, 32) : "";
    const comment = typeof payload.comment === "string" ? payload.comment.trim().slice(0, 500) : "";
    const items = normalizeItems(payload.items);

    if (customerName.length < 2 || phone.length < 6 || !items) {
      return Response.json({ message: "Проверьте имя, телефон и состав заказа" }, { status: 400 });
    }

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (!Number.isSafeInteger(total) || total < 1) {
      return Response.json({ message: "Не удалось рассчитать сумму" }, { status: 400 });
    }

    const db = getDb();

    const [created] = await db
      .insert(orders)
      .values({ customerName, phone, comment: comment || null, items, total })
      .returning({ id: orders.id });

    return Response.json({ orderId: created.id });
  } catch {
    return Response.json({ message: "Сервис заказов временно недоступен" }, { status: 500 });
  }
}
