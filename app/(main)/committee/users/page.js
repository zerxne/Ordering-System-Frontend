// committee/users/page.js - 系統使用者管理列表
import { cookies } from "next/headers";
import { COOKIE_NAME, ENDPOINTS, SERVICES, apiFetch, jsonOrEmpty, serviceUrl } from "@/lib/api";
import { MOCK_USERS } from "@/lib/mockData";
import Link from "next/link";

async function getUsers() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  try {
    const res = await apiFetch(serviceUrl(SERVICES.iam, ENDPOINTS.iamUsers), { token });
    if (!res.ok) return MOCK_USERS;
    const data = await jsonOrEmpty(res);
    return Array.isArray(data) ? data : data.users || data.items || MOCK_USERS;
  } catch {
    return MOCK_USERS;
  }
}

const ROLE_META = {
  admin:    { label: "管理員", color: "bg-[var(--navy-50)] text-[var(--navy-600)]" },
  employee: { label: "員工",   color: "bg-[var(--teal-50)] text-[var(--teal-600)]" },
  vendor:   { label: "商家",   color: "bg-[var(--warning-bg)] text-[var(--warning-fg)]" },
};

export default async function UsersPage({ searchParams }) {
  const users  = await getUsers();
  const filter = (await searchParams)?.role ?? "all";

  const filtered = filter === "all" ? users : users.filter((u) => u.role === filter);

  const counts = {
    all:      users.length,
    admin:    users.filter((u) => u.role === "admin").length,
    employee: users.filter((u) => u.role === "employee").length,
    vendor:   users.filter((u) => u.role === "vendor").length,
  };

  const tabs = [
    { key: "all",      label: "全部",   count: counts.all },
    { key: "admin",    label: "管理員", count: counts.admin },
    { key: "employee", label: "員工",   count: counts.employee },
    { key: "vendor",   label: "商家",   count: counts.vendor },
  ];

  return (
    <div className="w-full space-y-6">

      {/* 標題 */}
      <section className="surface-panel flex items-center justify-between gap-4 rounded-lg px-4 py-5 sm:px-6 lg:px-7">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--teal-600)]">IAM</p>
          <h1 className="mt-2 text-3xl font-black text-[var(--navy-900)]">系統使用者</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            管理員工、管理員與商家帳號，可新增或查看個別帳號詳情。
          </p>
        </div>
        <Link
          href="/committee/users/new"
          className="inline-flex shrink-0 min-h-11 items-center rounded-md bg-[var(--navy-600)] px-5 text-sm font-bold text-white transition hover:bg-[var(--navy-800)]"
        >
          + 新增使用者
        </Link>
      </section>

      {/* 統計橫列 */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "管理員", count: counts.admin, tone: "navy" },
          { label: "員工",   count: counts.employee, tone: "teal" },
          { label: "商家",   count: counts.vendor, tone: "amber" },
        ].map(({ label, count, tone }) => {
          const styles = {
            navy:  "border-[var(--navy-600)]  bg-[var(--navy-50)]   text-[var(--navy-600)]",
            teal:  "border-[var(--teal-400)]  bg-[var(--teal-50)]   text-[var(--teal-600)]",
            amber: "border-[var(--warning-fg)] bg-[var(--warning-bg)] text-[var(--warning-fg)]",
          };
          return (
            <div key={label} className={`rounded-lg border-l-4 px-5 py-4 ${styles[tone]}`}>
              <p className="text-sm font-bold">{label}</p>
              <p className="mt-1 text-2xl font-black">{count}</p>
            </div>
          );
        })}
      </div>

      {/* 列表 */}
      <div className="surface-panel overflow-hidden rounded-lg">
        {/* Tabs */}
        <div className="flex overflow-x-auto border-b border-[var(--line)]">
          {tabs.map((tab) => (
            <Link
              key={tab.key}
              href={tab.key === "all" ? "/committee/users" : `/committee/users?role=${tab.key}`}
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
                <th className="px-5 py-3">使用者</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">角色</th>
                <th className="px-5 py-3">建立時間</th>
                <th className="px-5 py-3">最後登入</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((user) => {
                const { label = user.role ?? "employee", color = "bg-slate-100 text-slate-500" } =
                  ROLE_META[user.role] ?? {};
                return (
                  <tr key={user.id || user.email} className="bg-white transition hover:bg-[var(--surface-muted)]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--navy-50)] text-sm font-black text-[var(--navy-600)]">
                          {(user.email?.[0] ?? "U").toUpperCase()}
                        </span>
                        <div>
                          <p className="font-bold text-[var(--navy-900)]">{user.name || user.email}</p>
                          <p className="text-xs text-slate-400">ID #{user.id || "-"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{user.email}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${color}`}>{label}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {user.created_at
                        ? new Date(user.created_at).toLocaleDateString("zh-TW")
                        : "-"}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {user.last_login_at
                        ? new Date(user.last_login_at).toLocaleString("zh-TW", {
                            month: "2-digit", day: "2-digit",
                            hour: "2-digit", minute: "2-digit",
                          })
                        : "-"}
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/committee/users/${user.id}`}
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
                {filter === "all" ? "目前沒有使用者" : `沒有「${ROLE_META[filter]?.label ?? filter}」角色的帳號`}
              </p>
              <Link href="/committee/users/new" className="mt-3 inline-block text-xs font-semibold text-[var(--teal-600)] hover:underline">
                新增使用者 →
              </Link>
            </div>
          )}
        </div>

        {filtered.length > 0 && (
          <div className="border-t border-[var(--line)] bg-[var(--navy-50)] px-5 py-3">
            <p className="text-xs font-semibold text-slate-500">
              顯示 {filtered.length} / {users.length} 位使用者
            </p>
          </div>
        )}
      </div>
    </div>
  );
}