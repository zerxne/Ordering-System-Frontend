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

function appealUrl(id) {
  return serviceUrl(SERVICES.appeal, `${ENDPOINTS.appeals}/${encodeURIComponent(id)}`);
}

function mockAppeal(id) {
  return MOCK_APPEALS.find((appeal) => String(appeal.id) === String(id)) || { id };
}

export async function PATCH(request, { params }) {
  const { id } = await params;
  const payload = await request.json().catch(() => ({}));

  if (!SERVICES.appeal) {
    return NextResponse.json({ ...mockAppeal(id), ...payload });
  }

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(appealUrl(id), {
      token,
      method: "PATCH",
      body: payload,
    });
    const data = await jsonOrEmpty(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    if (USE_LOCAL_MOCKS) return NextResponse.json({ ...mockAppeal(id), ...payload, mock: true });
    return NextResponse.json({ message: "申訴服務無法連線" }, { status: 503 });
  }
}

export async function DELETE(_request, { params }) {
  const { id } = await params;

  if (!SERVICES.appeal) {
    return NextResponse.json({ id, deleted: true });
  }

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(appealUrl(id), {
      token,
      method: "DELETE",
    });
    const data = await jsonOrEmpty(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    if (USE_LOCAL_MOCKS) return NextResponse.json({ id, deleted: true, mock: true });
    return NextResponse.json({ message: "申訴服務無法連線" }, { status: 503 });
  }
}
