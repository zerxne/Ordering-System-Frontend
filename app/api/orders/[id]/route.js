import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  COOKIE_NAME,
  ENDPOINTS,
  SERVICES,
  USE_LOCAL_MOCKS,
  apiFetch,
  jsonOrEmpty,
  serviceUrl,
} from "@/lib/api";
import { MOCK_ORDERS } from "@/lib/mockData";

function orderUrl(id) {
  return serviceUrl(SERVICES.order, `${ENDPOINTS.orders}/${encodeURIComponent(id)}`);
}

function mockOrder(id) {
  return (
    MOCK_ORDERS.find((order) => String(order.id) === String(id)) || {
      ...MOCK_ORDERS[0],
      id,
      status: "ordered",
    }
  );
}

export async function GET(_request, { params }) {
  const { id } = await params;

  if (!SERVICES.order) {
    return NextResponse.json(mockOrder(id));
  }

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(orderUrl(id), { token });
    const data = await jsonOrEmpty(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(mockOrder(id));
  }
}

export async function PATCH(request, { params }) {
  const { id } = await params;
  const payload = await request.json().catch(() => ({}));

  if (!SERVICES.order) {
    const current = mockOrder(id);
    const quantity = Number(payload.quantity ?? current.quantity ?? 1);
    const price = Number(current.price ?? 0);

    return NextResponse.json({
      ...current,
      ...payload,
      quantity,
      pickup_time: payload.pickup_time || current.pickup_time,
      total_amount: price * quantity,
      status: current.status === "cancelled" ? "cancelled" : "ordered",
    });
  }

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(orderUrl(id), {
      token,
      method: "PATCH",
      body: payload,
    });
    const data = await jsonOrEmpty(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    if (USE_LOCAL_MOCKS) {
      const current = mockOrder(id);
      const quantity = Number(payload.quantity ?? current.quantity ?? 1);
      const price = Number(current.price ?? 0);

      return NextResponse.json({
        ...current,
        ...payload,
        quantity,
        pickup_time: payload.pickup_time || current.pickup_time,
        total_amount: price * quantity,
        status: current.status === "cancelled" ? "cancelled" : "ordered",
        mock: true,
      });
    }

    return NextResponse.json({ message: "訂單服務無法連線" }, { status: 503 });
  }
}

export async function DELETE(_request, { params }) {
  const { id } = await params;

  if (!SERVICES.order) {
    return NextResponse.json({
      ...mockOrder(id),
      status: "cancelled",
      cancelled_at: new Date().toISOString(),
    });
  }

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(orderUrl(id), {
      token,
      method: "DELETE",
    });
    const data = await jsonOrEmpty(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    if (USE_LOCAL_MOCKS) {
      return NextResponse.json({
        ...mockOrder(id),
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        mock: true,
      });
    }

    return NextResponse.json({ message: "訂單服務無法連線" }, { status: 503 });
  }
}
