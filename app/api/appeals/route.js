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
import { MOCK_APPEALS } from "@/lib/mockData";

export async function POST(request) {
  const payload = await request.json().catch(() => ({}));

  if (!payload.orderId && !payload.order_id) {
    return NextResponse.json({ message: "請選擇關聯訂單" }, { status: 400 });
  }

  if (!payload.message) {
    return NextResponse.json({ message: "請輸入申訴內容" }, { status: 400 });
  }

  if (!SERVICES.appeal) {
    return NextResponse.json(
      {
        id: `APL-DEMO-${Date.now()}`,
        status: "submitted",
        ...payload,
      },
      { status: 201 },
    );
  }

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(serviceUrl(SERVICES.appeal, ENDPOINTS.appeals), {
      token,
      method: "POST",
      body: payload,
    });
    const data = await jsonOrEmpty(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    if (USE_LOCAL_MOCKS) {
      return NextResponse.json(
        {
          id: `APL-DEMO-${Date.now()}`,
          status: "submitted",
          ...payload,
          mock: true,
        },
        { status: 201 },
      );
    }

    return NextResponse.json({ message: "申訴服務無法連線" }, { status: 503 });
  }
}

export async function GET() {
  if (!SERVICES.appeal) {
    return NextResponse.json(MOCK_APPEALS);
  }

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(serviceUrl(SERVICES.appeal, ENDPOINTS.appeals), { token });
    const data = await jsonOrEmpty(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(MOCK_APPEALS);
  }
}
