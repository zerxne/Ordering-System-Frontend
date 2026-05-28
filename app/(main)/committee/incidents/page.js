// committee/incidents/page.js - 帳務事件列表
import { cookies } from "next/headers";
import { COOKIE_NAME, ENDPOINTS, SERVICES, apiFetch, jsonOrEmpty, serviceUrl } from "@/lib/api";
import { MOCK_INCIDENTS } from "@/lib/mockData";
import Link from "next/link";

async function getIncidents() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  try {
    const res = await apiFetch(serviceUrl(SERVICES.billing, ENDPOINTS.billingIncidents), { token });
    if (!res.ok) return MOCK_INCIDENTS;
    const data = await jsonOrEmpty(res);
    return Array.isArray(data) ? data : data.incidents || data.items || MOCK_INCIDENTS;
  } catch {
    return MOCK_INCIDENTS;
  }
}

const STATUS_META = {
  open:     { label: "待處理", color: "bg-red-50 text-red-500 border-red-200" },
  resolved: { label: "已解決", color: "bg-[var(--teal-50)] text-[var(--teal-600)] border-[var(--teal-400)]" },
  closed:   { label: "已關閉", color: "bg-slate-100 text-slate-400 border-slate-200" },
};

const TYPE_LABEL = {
  overcharge:   "多扣款",
  undercharge:  "少扣款",
  refund:       "退款申請",
  duplicate:    "重複扣款",
  other:        "其他",
};

export default async function IncidentsPage({ searchParams }) {
  const incidents = await getIncidents();
  const filter    = (await searchParams)?.status ?? "all";

  const filtered = filter === "all" ? incidents : incidents.filter((i) => i.status === filter);

  const counts = {
    all:      incidents.length,
    open:     incidents.filter((i) => i.status === "open").length,
    resolved: incidents.filter((i) => i.status === "resolved").length,
    closed:   incidents.filter((i) => i.status === "closed").length,
  };

  const totalOpen = incidents
    .filter((i) => i.status === "open")
    .reduce((sum, i) => sum + Number(i.amount ?? 0), 0);

  const tabs = [
    { key: "all",      label: "全部",   count: counts.all },
    { key: "open",     label: "待處理", count: counts.open },
    { key: "resolved", label: "已解決", count: counts.resolved },
    { key: "closed",   label: "已關閉", count: counts.closed },
  ];

  return (
    <div className="w-full space-y-6">

      {/* 標題 */}
      <section className="surface-panel flex items-center justify-between gap-4 rounded-lg px-4 py-5 sm:px-6 lg:px-7">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--teal-600)]">Billing</p>
          <h1 className="mt-2 text-3xl font-black text-[var(--navy-900)]">帳務事件</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            追蹤多扣款、退款申請或異常扣款事件。
          </p>
        </div>
        <Link
          href="/committee/incidents/new"
          className="inline-flex shrink-0 min-h-11 items-center rounded-md bg-[var(--navy-600)] px-5 text-sm font-bold text-white transition hover:bg-[var(--navy-800)]"
        >
          + 新增事件
        </Link>
      </section>

      {/* 待處理金額摘要 */}
      {totalOpen > 0 && (
        <div className="flex items-center gap-4 rounded-lg border border-[var(--warning-fg)]/30 bg-[var(--warning-bg)] px-5 py-4">
          <svg className="h-5 w-5 shrink-0 text-[var(--warning-fg)]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-sm font-bold text-[var(--warning-fg)]">
            目前有 {counts.open} 件待處理帳務事件，涉及金額合計 <span className="text-base">${totalOpen.toLocaleString()}</span>
          </p>
        </div>
      )}

      {/* 列表 */}
      <div className="surface-panel overflow-hidden rounded-lg">
        {/* Tabs */}
        <div className="flex overflow-x-auto border-b border-[var(--line)]">
          {tabs.map((tab) => (
            <Link
              key={tab.key}
              href={tab.key === "all" ? "/committee/incidents" : `/committee/incidents?status=${tab.key}`}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-5 py-3.5 text-sm font-semibold transition-colors ${
                filter === tab.key
                  ? "border-[var(--teal-600)] text-[var(--teal-600)]"
                  : "border-transparent text-slate-500 hover:text-[var(--navy-900)]"
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  filter === tab.key ? "bg-[var(--teal-50)] text-[var(--teal-600)]" : "bg-slate-100 text-slate-500"
                }`}>
                  {tab.count}
                </span>
              )}
            </Link>
          ))}
        </div>

        {/* 表格 */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
            <thead className="bg-[var(--navy-50)] text-xs font-bold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">事件編號</th>
                <th className="px-5 py-3">標題</th>
                <th className="px-5 py-3">類型</th>
                <th className="px-5 py-3">員工</th>
                <th className="px-5 py-3 text-right">金額</th>
                <th className="px-5 py-3">建立時間</th>
                <th className="px-5 py-3">狀態</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((incident) => {
                const { label = incident.status ?? "未知", color = "bg-slate-100 text-slate-500 border-slate-200" } =
                  STATUS_META[incident.status] ?? {};
                return (
                  <tr key={incident.id} className="bg-white transition hover:bg-[var(--surface-muted)]">
                    <td className="px-5 py-4 font-semibold text-[var(--navy-900)]">{incident.id}</td>
                    <td className="max-w-[10rem] px-5 py-4 font-medium text-slate-700">
                      <span className="line-clamp-1">{incident.title || "-"}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {TYPE_LABEL[incident.type] ?? incident.type ?? "-"}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{incident.employee_name || incident.employee_id || "-"}</td>
                    <td className="px-5 py-4 text-right font-black text-[var(--warning-fg)]">
                      ${Number(incident.amount ?? 0).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {incident.created_at
                        ? new Date(incident.created_at).toLocaleString("zh-TW", {
                            month: "2-digit", day: "2-digit",
                            hour: "2-digit", minute: "2-digit",
                          })
                        : "-"}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${color}`}>
                        {label}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/committee/incidents/${incident.id}`}
                        className="text-xs font-semibold text-[var(--teal-600)] hover:underline"
                      >
                        詳情 →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {!filtered.length && (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-bold text-slate-400">
                {filter === "all" ? "目前沒有帳務事件" : `沒有「${tabs.find((t) => t.key === filter)?.label}」的事件`}
              </p>
              <Link href="/committee/incidents/new" className="mt-3 inline-block text-xs font-semibold text-[var(--teal-600)] hover:underline">
                建立新事件 →
              </Link>
            </div>
          )}
        </div>

        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--navy-50)] px-5 py-3">
            <p className="text-xs font-semibold text-slate-500">
              顯示 {filtered.length} / {incidents.length} 筆
            </p>
            {filter !== "all" && (
              <p className="text-xs font-bold text-[var(--warning-fg)]">
                合計：${filtered.reduce((s, i) => s + Number(i.amount ?? 0), 0).toLocaleString()}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}