import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  COOKIE_NAME,
  ENDPOINTS,
  SERVICES,
  apiFetch,
  jsonOrEmpty,
  serviceUrl,
  withPathParams,
} from "@/lib/api";
import { MOCK_NOTIFICATIONS } from "@/lib/mockData";

export async function GET() {
  if (!SERVICES.notification) {
    return NextResponse.json(MOCK_NOTIFICATIONS);
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const userId = cookieStore.get("userId")?.value;
  const path = userId
    ? withPathParams(ENDPOINTS.notificationsByUser, { id: userId })
    : ENDPOINTS.notifications;

  try {
    const res = await apiFetch(serviceUrl(SERVICES.notification, path), { token });
    const data = await jsonOrEmpty(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(MOCK_NOTIFICATIONS);
  }
}

export async function PATCH(request) {
  const payload = await request.json().catch(() => ({}));
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const userId = cookieStore.get("userId")?.value || payload.userId || payload.user_id;

  if (!userId) {
    return NextResponse.json({ message: "缺少使用者 ID" }, { status: 400 });
  }

  if (!SERVICES.notification) {
    return NextResponse.json({
      id: payload.id,
      userId,
      read: true,
      read_at: new Date().toISOString(),
    });
  }

  try {
    const res = await apiFetch(
      serviceUrl(SERVICES.notification, withPathParams(ENDPOINTS.notificationMarkRead, { id: userId })),
      {
        token,
        method: "PATCH",
        body: {
          ...payload,
          userId,
          user_id: userId,
          notificationId: payload.id,
          notification_id: payload.id,
        },
      },
    );
    const data = await jsonOrEmpty(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ message: "通知服務無法連線" }, { status: 503 });
  }
}
