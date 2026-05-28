import Link from "next/link";

// ─────────────────────────────────────────────
// 模擬資料 (Demo 專用)
// ─────────────────────────────────────────────

const MOCK_APPLICATIONS = [
  { id: "V-9901", name: "美味便當專賣店", tax_id: "12345678", date: "2026-05-25", status: "pending" },
  { id: "V-9902", name: "健康輕食沙拉吧", tax_id: "87654321", date: "2026-05-26", status: "pending" },
];

const MOCK_VENDORS = [
  { id: "V-001", name: "台積星巴克", category: "飲品", points: 0, status: "active" },
  { id: "V-002", name: "好霸王豬腳", category: "中式便當", points: 3, status: "active" },
  { id: "V-003", name: "活力果汁吧", category: "飲品", points: 12, status: "warning" }, // 警戒狀態
  { id: "V-004", name: "道地義大利麵", category: "異國料理", points: 0, status: "active" },
  { id: "V-005", name: "雷雷雷地雷便當", category: "中式便當", points: 20, status: "suspended" }, // 停權狀態
];

const MOCK_PENALTIES = [
  { id: "P-101", vendor: "活力果汁吧", reason: "餐點內有異物(客訴成立)", points: 5, date: "2026-05-20" },
  { id: "P-102", vendor: "活力果汁吧", reason: "遲到超過30分鐘", points: 3, date: "2026-05-15" },
  { id: "P-103", vendor: "雷雷雷地雷便當", reason: "重大食安違規", points: 15, date: "2026-05-10" },
  { id: "P-104", vendor: "好霸王豬腳", reason: "餐點少送未補", points: 3, date: "2026-05-01" },
];

// ─────────────────────────────────────────────
// 頁面主體
// ─────────────────────────────────────────────

export default async function VendorManagementPage() {
  const pendingAppsCount = MOCK_APPLICATIONS.length;
  const activeVendorsCount = MOCK_VENDORS.filter(v => v.status === "active").length;
  const warningVendorsCount = MOCK_VENDORS.filter(v => v.points >= 10).length;

  return (
    <div className="w-full space-y-6">

      {/* ── 標題 ── */}
      <section className="surface-panel rounded-lg px-4 py-5 sm:px-6 lg:px-7">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--teal-600)]">
          Vendor Management
        </p>
        <h1 className="mt-2 text-3xl font-black text-[var(--navy-900)]">商家管理總覽</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          審核新商家的入駐申請，並監控現有商家的服務品質與扣分紀錄。
        </p>
      </section>

      {/* ── 統計卡片 ── */}
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="待審核入駐"
          value={pendingAppsCount}
          sub="件申請等待處理"
          tone="amber"
        />
        <StatCard
          label="營運中商家"
          value={activeVendorsCount}
          sub="目前正常提供點餐"
          tone="teal"
        />
        <StatCard
          label="扣分警戒商家"
          value={warningVendorsCount}
          sub="累計記點超過 10 分"
          tone="danger"
        />
      </section>

      {/* ── 主內容 ── */}
      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">

        {/* 左半部：待審核申請 & 扣分紀錄 */}
        <div className="flex flex-col gap-6">
          
          {/* 1. 待審核入駐申請 */}
          <div className="surface-panel overflow-hidden rounded-lg">
            <div className="flex items-center justify-between border-b border-[var(--line)] p-5">
              <div>
                <p className="text-sm font-bold text-slate-500">Applications</p>
                <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">入駐申請審核</h2>
              </div>
              <Link href="/committee/vendors/applications" className="text-xs font-semibold text-[var(--teal-600)] hover:underline">
                查看全部 →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {MOCK_APPLICATIONS.map((app) => (
                <div key={app.id} className="flex items-center justify-between p-5 bg-white transition hover:bg-[var(--surface-muted)]">
                  <div>
                    <h3 className="font-bold text-[var(--navy-900)]">{app.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">統編: {app.tax_id} | 申請日: {app.date}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
                      退件
                    </button>
                    <button className="rounded-md bg-[var(--teal-500)] px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm hover:bg-[var(--teal-600)]">
                      審核通過
                    </button>
                  </div>
                </div>
              ))}
              {!MOCK_APPLICATIONS.length && (
                <p className="px-5 py-6 text-center text-sm text-slate-400">目前沒有待審核的申請</p>
              )}
            </div>
          </div>

          {/* 2. 近期扣分紀錄 */}
          <div className="surface-panel overflow-hidden rounded-lg">
            <div className="flex items-center justify-between border-b border-[var(--line)] p-5">
              <div>
                <p className="text-sm font-bold text-slate-500">Recent Penalties</p>
                <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">近期扣分紀錄</h2>
              </div>
              <Link href="/committee/vendors/penalties" className="text-xs font-semibold text-[var(--teal-600)] hover:underline">
                完整紀錄 →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {MOCK_PENALTIES.map((penalty) => (
                <div key={penalty.id} className="flex items-center justify-between p-5 bg-white transition hover:bg-[var(--surface-muted)]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-[var(--navy-900)]">{penalty.vendor}</h3>
                      <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-black text-red-600">
                        -{penalty.points} 分
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-500">{penalty.reason}</p>
                  </div>
                  <p className="text-xs font-medium text-slate-400 shrink-0">{penalty.date}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* 右半部：現有商家清單 */}
        <div className="surface-panel overflow-hidden rounded-lg self-start">
          <div className="flex items-center justify-between border-b border-[var(--line)] p-5">
            <div>
              <p className="text-sm font-bold text-slate-500">Active Vendors</p>
              <h2 className="mt-1 text-2xl font-black text-[var(--navy-900)]">合作商家清單</h2>
            </div>
            <button className="rounded-md border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-bold text-[var(--navy-600)] shadow-sm hover:bg-slate-50">
              + 新增記點
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-[var(--navy-50)] text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">商家名稱</th>
                  <th className="px-5 py-3 text-center">累計記點</th>
                  <th className="px-5 py-3">狀態</th>
                  <th className="px-5 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MOCK_VENDORS.map((vendor) => {
                  const statusInfo = {
                    active: { label: "營運中", color: "bg-[var(--teal-50)] text-[var(--teal-600)] border-[var(--teal-200)]" },
                    warning: { label: "警戒", color: "bg-orange-50 text-orange-600 border-orange-200" },
                    suspended: { label: "停權", color: "bg-red-50 text-red-500 border-red-200" },
                  }[vendor.status];

                  return (
                    <tr key={vendor.id} className="bg-white transition hover:bg-[var(--surface-muted)]">
                      <td className="px-5 py-4">
                        <p className="font-bold text-[var(--navy-900)]">{vendor.name}</p>
                        <p className="text-xs text-slate-400">{vendor.category} | {vendor.id}</p>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`font-black ${vendor.points >= 10 ? "text-red-500" : "text-[var(--navy-600)]"}`}>
                          {vendor.points}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link 
                          href={`/committee/vendors/${vendor.id}`}
                          className="text-xs font-bold text-sky-600 hover:text-sky-800"
                        >
                          管理
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </section>
    </div>
  );
}

// ─────────────────────────────────────────────
// 子元件
// ─────────────────────────────────────────────

function StatCard({ label, value, sub, tone }) {
  const styles = {
    teal:  "border-[var(--teal-400)]  bg-[var(--teal-50)]   text-[var(--teal-600)]",
    amber: "border-yellow-400         bg-yellow-50          text-yellow-700",
    danger:"border-red-400            bg-red-50             text-red-600",
  };

  return (
    <div className={`rounded-lg border-l-4 p-5 ${styles[tone]}`}>
      <p className="text-sm font-bold opacity-80">{label}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
      {sub && <p className="mt-1 text-xs font-medium opacity-70">{sub}</p>}
    </div>
  );
}