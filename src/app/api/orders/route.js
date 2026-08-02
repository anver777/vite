import { db } from "@/db";
import { orders } from "@/db/schema";

export const dynamic = "force-dynamic";

function normalizeItems(value) {
  if (!Array.isArray(value) || value.length === 0 || value.length > 30) return null;

  const items = [];
  for (const item of value) {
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

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object") {
      return Response.json({ message: "Некорректные данные заказа" }, { status: 400 });
    }

    const customerName = typeof body.customerName === "string" ? body.customerName.trim().slice(0, 120) : "";
    const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 32) : "";
    const comment = typeof body.comment === "string" ? body.comment.trim().slice(0, 500) : "";
    const items = normalizeItems(body.items);

    if (customerName.length < 2 || phone.length < 6 || !items) {
      return Response.json({ message: "Проверьте имя, телефон и состав заказа" }, { status: 400 });
    }

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (!Number.isSafeInteger(total) || total < 1) {
      return Response.json({ message: "Не удалось рассчитать сумму" }, { status: 400 });
    }

    const [created] = await db
      .insert(orders)
      .values({ customerName, phone, comment: comment || null, items, total })
      .returning({ id: orders.id });

    return Response.json({ orderId: created.id });
  } catch {
    return Response.json({ message: "Сервис заказов временно недоступен" }, { status: 500 });
  }
}
