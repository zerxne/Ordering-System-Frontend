// committee/appeals/page.js - 福委會申訴案件列表，可依狀態篩選並快速跳轉詳情
import { cookies } from "next/headers";
import { COOKIE_NAME, ENDPOINTS, SERVICES, apiFetch, jsonOrEmpty, serviceUrl } from "@/lib/api";
import { MOCK_APPEALS } from "@/lib/mockData";
import Link from "next/link";

async function getAppeals() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  try {
    const res = await apiFetch(serviceUrl(SERVICES.appeal, ENDPOINTS.appeals), { token });
    if (!res.ok) return MOCK_APPEALS;
    const data = await jsonOrEmpty(res);
    return Array.isArray(data) ? data : data.appeals || data.items || MOCK_APPEALS;
  } catch {
    return MOCK_APPEALS;
  }
}

const STATUS_META = {
  open:     { label: "待處理", color: "bg-blue-50 text-blue-600 border-blue-200" },
  pending:  { label: "審核中", color: "bg-yellow-50 text-yellow-600 border-yellow-200" },
  resolved: { label: "已解決", color: "bg-[var(--teal-50)] text-[var(--teal-600)] border-[var(--teal-400)]" },
  rejected: { label: "已駁回", color: "bg-red-50 text-red-400 border-red-200" },
  closed:   { label: "已關閉", color: "bg-slate-100 text-slate-400 border-slate-200" },
};

const REASON_LABEL = {
  wrong_item:     "餐點內容不符",
  late_delivery:  "送達延遲",
  payment_issue:  "薪資扣款問題",
  cancel_issue:   "取消訂單問題",
  other:          "其他",
};

export default async function AppealsPage({ searchParams }) {
  const appeals = await getAppeals();
  const filter  = (await searchParams)?.status ?? "all";

  const filtered = filter === "all"
    ? appeals
    : appeals.filter((a) => a.status === filter);

  // 各狀態計數
  const counts = Object.fromEntries(
    Object.keys(STATUS_META).map((s) => [s, appeals.filter((a) => a.status === s).length])
  );
  counts.all = appeals.length;

  const tabs = [
    { key: "all",      label: "全部",   count: counts.all },
    { key: "open",     label: "待處理", count: counts.open },
    { key: "pending",  label: "審核中", count: counts.pending },
    { key: "resolved", label: "已解決", count: counts.resolved },
    { key: "rejected", label: "已駁回", count: counts.rejected },
    { key: "closed",   label: "已關閉", count: counts.closed },
  ];

  return (
    <div className="w-full space-y-6">

      {/* 標題 */}
      <section className="surface-panel flex items-center justify-between gap-4 rounded-lg px-4 py-5 sm:px-6 lg:px-7">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--teal-600)]">Appeals</p>
          <h1 className="mt-2 text-3xl font-black text-[var(--navy-900)]">申訴案件</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            檢視所有員工申訴，依狀態篩選並進行審核或分派。
          </p>
        </div>
        <Link
          href="/committee/appeals/new"
          className="inline-flex shrink-0 min-h-11 items-center justify-center rounded-md bg-[var(--navy-600)] px-5 text-sm font-bold text-white transition hover:bg-[var(--navy-800)]"
        >
          + 新增案件
        </Link>
      </section>

      {/* 狀態分頁 */}
      <div className="surface-panel overflow-hidden rounded-lg">
        {/* Tab 列 */}
        <div className="flex gap-0 overflow-x-auto border-b border-[var(--line)]">
          {tabs.map((tab) => (
            <Link
              key={tab.key}
              href={tab.key === "all" ? "/committee/appeals" : `/committee/appeals?status=${tab.key}`}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-5 py-3.5 text-sm font-semibold transition-colors ${
                filter === tab.key
                  ? "border-[var(--teal-600)] text-[var(--teal-600)]"
                  : "border-transparent text-slate-500 hover:text-[var(--navy-900)]"
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  filter === tab.key
                    ? "bg-[var(--teal-50)] text-[var(--teal-600)]"
                    : "bg-slate-100 text-slate-500"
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
                <th className="px-5 py-3">案件編號</th>
                <th className="px-5 py-3">申訴人</th>
                <th className="px-5 py-3">關聯訂單</th>
                <th className="px-5 py-3">申訴類型</th>
                <th className="px-5 py-3">問題描述</th>
                <th className="px-5 py-3">提交時間</th>
                <th className="px-5 py-3">狀態</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((appeal) => {
                const { label = appeal.status ?? "未知", color = "bg-slate-100 text-slate-500 border-slate-200" } =
                  STATUS_META[appeal.status] ?? {};
                return (
                  <tr key={appeal.id} className="bg-white transition hover:bg-[var(--surface-muted)]">
                    <td className="px-5 py-4 font-semibold text-[var(--navy-900)]">{appeal.id}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--navy-50)] text-xs font-black text-[var(--navy-600)]">
                          {(appeal.employee_name?.[0] ?? "?").toUpperCase()}
                        </span>
                        <span className="font-medium text-slate-700">{appeal.employee_name || "-"}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{appeal.order_id || appeal.orderId || "-"}</td>
                    <td className="px-5 py-4 text-slate-600">
                      {REASON_LABEL[appeal.reason] ?? appeal.reason ?? "-"}
                    </td>
                    <td className="max-w-[12rem] px-5 py-4 text-slate-600">
                      <span className="line-clamp-1">{appeal.message || appeal.description || "-"}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {appeal.created_at
                        ? new Date(appeal.created_at).toLocaleString("zh-TW", {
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
                        href={`/committee/appeals/${appeal.id}`}
                        className="text-xs font-semibold text-[var(--teal-600)] hover:underline"
                      >
                        審核 →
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
                {filter === "all" ? "目前沒有申訴案件" : `沒有「${tabs.find((t) => t.key === filter)?.label}」的案件`}
              </p>
              <Link href="/committee/appeals/new" className="mt-3 inline-block text-xs font-semibold text-[var(--teal-600)] hover:underline">
                建立新案件 →
              </Link>
            </div>
          )}
        </div>

        {/* 底部計數 */}
        {filtered.length > 0 && (
          <div className="border-t border-[var(--line)] bg-[var(--navy-50)] px-5 py-3">
            <p className="text-xs font-semibold text-slate-500">
              顯示 {filtered.length} / {appeals.length} 筆案件
            </p>
          </div>
        )}
      </div>
    </div>
  );
}