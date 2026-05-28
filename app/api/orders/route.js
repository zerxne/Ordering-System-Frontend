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
import { MOCK_MENUS, MOCK_ORDERS } from "@/lib/mockData";

function createMockOrder(payload) {
  const menuId = payload.menuId || payload.menu_id;
  const menu = MOCK_MENUS.find((item) => String(item.id) === String(menuId));

  return {
    id: `ORD-DEMO-${Date.now()}`,
    menu_id: menuId,
    menu_name: menu?.name || "示範餐點",
    vendor_name: menu?.vendor_name || "示範商家",
    quantity: payload.quantity || 1,
    price: menu?.price || 0,
    total_amount: (menu?.price || 0) * (payload.quantity || 1),
    status: "ordered",
    order_date: new Date().toISOString().slice(0, 10),
    pickup_time: payload.pickup_time || "12:20",
    note: payload.note || "",
    mock: true,
  };
}

export async function GET() {
  if (!SERVICES.order) {
    return NextResponse.json(MOCK_ORDERS);
  }

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(serviceUrl(SERVICES.order, ENDPOINTS.orders), { token });
    const data = await jsonOrEmpty(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(MOCK_ORDERS);
  }
}

export async function POST(request) {
  const payload = await request.json().catch(() => ({}));

  if (!payload.menuId && !payload.menu_id) {
    return NextResponse.json({ message: "缺少餐點 ID" }, { status: 400 });
  }

  if (!SERVICES.order) {
    return NextResponse.json(createMockOrder(payload), { status: 201 });
  }

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(serviceUrl(SERVICES.order, ENDPOINTS.orders), {
      token,
      method: "POST",
      body: payload,
    });
    const data = await jsonOrEmpty(res);
    if (!res.ok && USE_LOCAL_MOCKS) {
      return NextResponse.json(createMockOrder(payload), { status: 201 });
    }
    return NextResponse.json(data, { status: res.status });
  } catch {
    if (USE_LOCAL_MOCKS) {
      return NextResponse.json(createMockOrder(payload), { status: 201 });
    }

    return NextResponse.json({ message: "訂單服務無法連線" }, { status: 503 });
  }
}
