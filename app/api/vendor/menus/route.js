import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_NAME, SERVICES, apiFetch, serviceUrl } from "@/lib/api";

export async function POST(request) {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  const body = await request.json();

  // 後端 Vendor Service 還沒好時，直接回傳假成功讓前端開發繼續
  if (!SERVICES.vendor) {
    console.warn("[api/vendor/menus] VENDOR_URL 未設定，使用 mock 成功回應");
    return NextResponse.json(
      { id: Date.now(), ...body, message: "（mock）新增成功" },
      { status: 201 }
    );
  }

  // 後端好了之後走這裡
  try {
    const res = await apiFetch(serviceUrl(SERVICES.vendor, "/menus"), {
      method: "POST",
      token,
      body,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        { message: data.message || "新增失敗" },
        { status: res.status }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    console.error("[api/vendor/menus] 轉發失敗:", err);
    return NextResponse.json({ message: "伺服器錯誤，請稍後再試" }, { status: 500 });
  }
}