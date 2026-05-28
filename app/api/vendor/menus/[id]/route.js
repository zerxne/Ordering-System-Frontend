import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_NAME, SERVICES, apiFetch, serviceUrl } from "@/lib/api";

// 後端沒好時的 mock 資料（和 mockData.js 保持一致）
const MOCK_MENU = {
  id: 1,
  name:         "範例餐點",
  category:     "便當",
  price:        80,
  daily_limit:  30,
  description:  "",
  is_available: true,
  image_url:    null,
};

export async function GET(request, { params }) {
  const { id } = await params;
  const token  = (await cookies()).get(COOKIE_NAME)?.value;

  if (!SERVICES.vendor) {
    return NextResponse.json({ ...MOCK_MENU, id: Number(id) });
  }

  try {
    const res  = await apiFetch(serviceUrl(SERVICES.vendor, `/menus/${id}`), { token });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return NextResponse.json({ message: data.message || "查無此餐點" }, { status: res.status });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ ...MOCK_MENU, id: Number(id) });
  }
}

export async function PATCH(request, { params }) {
  const { id }  = await params;
  const token   = (await cookies()).get(COOKIE_NAME)?.value;
  const payload = await request.json().catch(() => ({}));

  if (!SERVICES.vendor) {
    console.warn("[api/vendor/menus/[id]] VENDOR_URL 未設定，mock 成功");
    return NextResponse.json({ id: Number(id), ...payload });
  }

  try {
    const res  = await apiFetch(serviceUrl(SERVICES.vendor, `/menus/${id}`), {
      method: "PATCH", token, body: payload,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return NextResponse.json({ message: data.message || "更新失敗" }, { status: res.status });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ message: "伺服器錯誤" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  const token  = (await cookies()).get(COOKIE_NAME)?.value;

  if (!SERVICES.vendor) {
    console.warn("[api/vendor/menus/[id]] VENDOR_URL 未設定，mock 刪除成功");
    return NextResponse.json({ message: "（mock）已刪除" });
  }

  try {
    const res  = await apiFetch(serviceUrl(SERVICES.vendor, `/menus/${id}`), {
      method: "DELETE", token,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return NextResponse.json({ message: data.message || "刪除失敗" }, { status: res.status });
    }
    return NextResponse.json({ message: "已刪除" });
  } catch {
    return NextResponse.json({ message: "伺服器錯誤" }, { status: 500 });
  }
}