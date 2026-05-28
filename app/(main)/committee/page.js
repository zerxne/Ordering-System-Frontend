// committee/page.js - 福委會工作台首頁，展示申訴案件、帳務事件和使用者統計
import { cookies } from "next/headers";
import { COOKIE_NAME, ENDPOINTS, SERVICES, apiFetch, jsonOrEmpty, serviceUrl } from "@/lib/api";
import { MOCK_APPEALS, MOCK_INCIDENTS, MOCK_USERS } from "@/lib/mockData";
import Link from "next/link";

// ─────────────────────────────────────────────
// 資料抓取
// ─────────────────────────────────────────────

async function fetchCollection(service, path, fallback) {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  try {
    const res = await apiFetch(serviceUrl(service, path), { token });
    if (!res.ok) return fallback;
    const data = await jsonOrEmpty(res);
    return Array.isArray(data)
      ? data
      : data.items || data.appeals || data.incidents || data.users || fallback;
  } catch {
    return fallback;
  }
}

// ─────────────────────────────────────────────
// 狀態設定
// ─────────────────────────────────────────────

const APPEAL_STATUS = {
  open:     { label: "待處理", color: "bg-blue-50 text-blue-600 border-blue-200" },
  pending:  { label: "審核中", color: "bg-yellow-50 text-yellow-600 border-yellow-200" },
  resolved: { label: "已解決", color: "bg-[var(--teal-50)] text-[var(--teal-600)] border-[var(--teal-400)]" },
  rejected: { label: "已駁回", color: "bg-red-50 text-red-400 border-red-200" },
  closed:   { label: "已關閉", color: "bg-slate-100 text-slate-400 border-slate-200" },
};

const INCIDENT_STATUS = {
  open:     { label: "待處理", color: "bg-red-50 text-red-500 border-red-200" },
  resolved: { label: "已解決", color: "bg-[var(--teal-50)] text-[var(--teal-600)] border-[var(--teal-400)]" },
  closed:   { label: "已關閉", color: "bg-slate-100 text-slate-400 border-slate-200" },
};

// ─────────────────────────────────────────────
// 頁面主體
// ─────────────────────────────────────────────

export default async function CommitteePage() {
  const [appeals, incidents, users] = await Promise.all([
    fetchCollection(SERVICES.appeal,  ENDPOINTS.appeals,         MOCK_APPEALS),
    fetchCollection(SERVICES.billing, ENDPOINTS.billingIncidents, MOCK_INCIDENTS),
    fetchCollection(SERVICES.iam,     ENDPOINTS.iamUsers,         MOCK_USERS),
  ]);

  const openAppeals   = appeals.filter((a) => !["resolved", "closed", "rejected"].includes(a.status));
  const pendingAppeals = appeals.filter((a) => a.status === "pending");
  const openIncidents = incidents.filter((i) => !["resolved", "closed"].includes(i.status));
  const totalIncidentAmount = incidents.reduce((sum, i) => sum + Number(i.amount ?? 0), 0);

  return (
    <div className="w-full space-y-6">

      {/* ── 標題 ── */}
      <section className="surface-panel rounded-lg px-4 py-5 sm:px-6 lg:px-7">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--teal-600)]">
          Committee Desk
        </p>
        <h1 className="mt-2 text-3xl font-black text-[var(--navy-900)]">福委會工作台</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          集中檢視員工申訴、帳務事件、使用者狀態，以及把關商家入駐與扣分機制。
        </p>
      </section>

      {/* ── 統計卡片 ── */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatLink
          label="待處理申訴"
          value={openAppeals.length}
          sub={`${pendingAppeals.length} 件審核中`}
          tone="navy"
          href="/committee/appeals"
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />
        <StatLink
          label="帳務事件"
          value={openIncidents.length}
          sub={`$${totalIncidentAmount.toLocaleString()} 待處理`}
          tone="amber"
          href="/committee/incidents"
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatLink
          label="系統使用者"
          value={users.length}
          sub={`${users.filter((u) => u.role === "admin").length} 位管理員`}
          tone="teal"
          href="/committee/users"
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          }
        />
        <StatLink
          label="本月解決率"
          value={
            appeals.length
              ? `${Math.round((appeals.filter((a) => a.status === "resolved").length / appeals.length) * 100)}%`
              : "–"
          }
          sub="申訴案件解決比例"
          tone="slate"
          href="/committee/reports"
          icon={
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
      </section>

      {/* ── 主內容 ── */}
      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">

        {/* 左欄：申訴案件表格 */}
        <div className="surface-panel overflow-hidden rounded-lg self-start">
          <div className="flex items-center justify-between border-b border-[var(--line)] p-5">
            <div>
              <p className="text-sm font-bold text-slate-500">案件佇列</p>
              <h2 className="mt-1 text-2xl font-black text-[var(--navy-900)]">申訴案件</h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-600 sm:inline">
                {openAppeals.length} 待處理
              </span>
              <Link
                href="/committee/appeals"
                className="text-xs font-semibold text-[var(--teal-600)] hover:underline"
              >
                查看全部 →
              </Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-[var(--navy-50)] text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">案件編號</th>
                  <th className="px-5 py-3">申訴人</th>
                  <th className="px-5 py-3">原因</th>
                  <th className="px-5 py-3">提交時間</th>
                  <th className="px-5 py-3">狀態</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appeals.slice(0, 8).map((appeal) => {
                  const {
                    label = appeal.status ?? "未知",
                    color = "bg-slate-100 text-slate-500 border-slate-200",
                  } = APPEAL_STATUS[appeal.status] ?? {};
                  return (
                    <tr
                      key={appeal.id}
                      className="relative bg-white transition hover:bg-[var(--surface-muted)]"
                    >
                      <td className="px-5 py-4 font-semibold text-[var(--navy-900)]">
                        <Link 
                          href={`/committee/appeals/${appeal.id}`} 
                          className="absolute inset-0 z-10"
                          aria-label={`查看案件 ${appeal.id}`}
                        />
                        {appeal.id}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {appeal.employee_name || "-"}
                      </td>
                      <td className="max-w-[10rem] px-5 py-4 text-slate-600">
                        <span className="line-clamp-1">{appeal.reason || "-"}</span>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {appeal.created_at
                          ? new Date(appeal.created_at).toLocaleString("zh-TW", {
                              month: "2-digit",
                              day: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "-"}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`relative z-20 rounded-full border px-2.5 py-1 text-xs font-bold ${color}`}
                        >
                          {label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!appeals.length && (
              <p className="px-5 py-8 text-center text-sm text-slate-400">
                目前沒有申訴案件
              </p>
            )}
          </div>
        </div>

        {/* 右欄 */}
        <div className="grid gap-6 content-start">

          {/* ✨ 新增：商家入駐申請 */}
          <div className="surface-panel overflow-hidden rounded-lg">
            <div className="flex items-center justify-between border-b border-[var(--line)] p-5">
              <div>
                <p className="text-sm font-bold text-slate-500">商家管理</p>
                <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">入駐申請</h2>
              </div>
              <Link
                href="/committee/vendors/applications"
                className="text-xs font-semibold text-[var(--teal-600)] hover:underline"
              >
                審核作業 →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {/* 這裡先用靜態資料示意，之後可以串接 API 替換 */}
              <Link
                href="/committee/vendors/applications/V-9901"
                className="flex items-center justify-between gap-3 bg-white px-5 py-3.5 transition hover:bg-[var(--surface-muted)]"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-[var(--navy-900)]">美味便當專賣店</p>
                  <p className="mt-0.5 text-xs text-slate-400">統編: 12345678</p>
                </div>
                <span className="shrink-0 rounded-full bg-yellow-50 px-2.5 py-1 text-xs font-bold text-yellow-600">
                  待審核
                </span>
              </Link>
              <Link
                href="/committee/vendors/applications/V-9902"
                className="flex items-center justify-between gap-3 bg-white px-5 py-3.5 transition hover:bg-[var(--surface-muted)]"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-[var(--navy-900)]">健康輕食沙拉吧</p>
                  <p className="mt-0.5 text-xs text-slate-400">統編: 87654321</p>
                </div>
                <span className="shrink-0 rounded-full bg-yellow-50 px-2.5 py-1 text-xs font-bold text-yellow-600">
                  待審核
                </span>
              </Link>
            </div>
          </div>

          {/* 帳務事件 */}
          <div className="surface-panel overflow-hidden rounded-lg">
            <div className="flex items-center justify-between border-b border-[var(--line)] p-5">
              <div>
                <p className="text-sm font-bold text-slate-500">帳務異常</p>
                <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">帳務事件</h2>
              </div>
              <Link
                href="/committee/incidents"
                className="text-xs font-semibold text-[var(--teal-600)] hover:underline"
              >
                查看全部 →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {incidents.slice(0, 3).map((incident) => {
                const {
                  label = incident.status ?? "未知",
                  color = "bg-slate-100 text-slate-500 border-slate-200",
                } = INCIDENT_STATUS[incident.status] ?? {};
                return (
                  <Link
                    key={incident.id}
                    href={`/committee/incidents/${incident.id}`}
                    className="flex items-center justify-between gap-3 bg-white px-5 py-4 transition hover:bg-[var(--surface-muted)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[var(--navy-900)]">
                        {incident.title || incident.id}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">{incident.id}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="font-black text-[var(--warning-fg)]">
                        ${Number(incident.amount ?? 0).toLocaleString()}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs font-bold ${color}`}
                      >
                        {label}
                      </span>
                    </div>
                  </Link>
                );
              })}
              {!incidents.length && (
                <p className="px-5 py-6 text-center text-sm text-slate-400">
                  目前沒有帳務事件
                </p>
              )}
            </div>
          </div>

          {/* 使用者列表 */}
          <div className="surface-panel overflow-hidden rounded-lg">
            <div className="flex items-center justify-between border-b border-[var(--line)] p-5">
              <div>
                <p className="text-sm font-bold text-slate-500">帳號管理</p>
                <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">系統使用者</h2>
              </div>
              <Link
                href="/committee/users"
                className="text-xs font-semibold text-[var(--teal-600)] hover:underline"
              >
                查看全部 →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {users.slice(0, 3).map((user) => (
                <Link
                  key={user.id || user.email}
                  href={`/committee/users/${user.id}`}
                  className="flex items-center justify-between gap-3 bg-white px-5 py-3.5 transition hover:bg-[var(--surface-muted)]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--navy-50)] text-xs font-black text-[var(--navy-600)]">
                      {(user.email?.[0] ?? "U").toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[var(--navy-900)]">{user.email}</p>
                      <p className="text-xs text-slate-400">ID #{user.id || "-"}</p>
                    </div>
                  </div>
                  <RoleBadge role={user.role} />
                </Link>
              ))}
            </div>
          </div>

          {/* ✨ 更新：快速操作 */}
          <div className="surface-panel rounded-lg p-5">
            <p className="text-sm font-bold text-slate-500">快速操作</p>
            <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">常用功能</h2>
            <div className="mt-4 grid gap-2">
              <QuickAction href="/committee/vendors/applications" label="審核商家入駐" icon="🏪" />
              <QuickAction href="/committee/vendors/penalties" label="商家扣分紀錄" icon="⚠️" />
              <QuickAction href="/committee/appeals/new" label="新增申訴案件" icon="📝" />
              <QuickAction href="/committee/incidents/new" label="建立帳務事件" icon="💰" />
              <QuickAction href="/committee/users/new" label="新增系統使用者" icon="👤" />
              <QuickAction href="/committee/reports" label="查看月度報表" icon="📊" />
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}

// ─────────────────────────────────────────────
// 子元件
// ─────────────────────────────────────────────

/** 統計連結卡片 */
function StatLink({ label, value, sub, tone, href, icon }) {
  const styles = {
    teal:  "border-[var(--teal-400)]  bg-[var(--teal-50)]   text-[var(--teal-600)]",
    amber: "border-[var(--warning-fg)] bg-[var(--warning-bg)] text-[var(--warning-fg)]",
    navy:  "border-[var(--navy-600)]  bg-[var(--navy-50)]   text-[var(--navy-600)]",
    slate: "border-slate-400          bg-slate-50            text-slate-600",
  };

  return (
    <Link
      href={href}
      className={`block rounded-lg border-l-4 p-5 transition hover:brightness-95 ${styles[tone] ?? styles.slate}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-bold">{label}</p>
        <span className="opacity-40">{icon}</span>
      </div>
      <p className="mt-2 text-3xl font-black">{value}</p>
      {sub && <p className="mt-1 text-xs opacity-60">{sub}</p>}
      <p className="mt-3 text-xs font-semibold opacity-60">查看詳情 →</p>
    </Link>
  );
}

/** 角色標籤 */
function RoleBadge({ role }) {
  const map = {
    admin:    "bg-[var(--navy-50)]    text-[var(--navy-600)]",
    employee: "bg-[var(--teal-50)]    text-[var(--teal-600)]",
    vendor:   "bg-[var(--warning-bg)] text-[var(--warning-fg)]",
  };
  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
        map[role] ?? "bg-slate-100 text-slate-500"
      }`}
    >
      {role || "employee"}
    </span>
  );
}

/** 快速操作列 */
function QuickAction({ href, label, icon }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-md border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--navy-900)] transition hover:bg-[var(--surface-muted)]"
    >
      <span>{icon}</span>
      {label}
      <svg
        className="ml-auto h-4 w-4 text-slate-400"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}