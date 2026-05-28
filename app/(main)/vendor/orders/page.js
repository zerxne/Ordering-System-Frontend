import Link from "next/link";
import { cookies } from "next/headers";
import { COOKIE_NAME, ENDPOINTS, SERVICES, apiFetch, jsonOrEmpty, serviceUrl } from "@/lib/api";
import { MOCK_ORDERS } from "@/lib/mockData";

const STATUS_META = {
  pending: { label: "待確認", className: "bg-[var(--navy-50)] text-[var(--navy-600)]" },
  ordered: { label: "新訂單", className: "bg-blue-50 text-blue-600" },
  preparing: { label: "製作中", className: "bg-[var(--warning-bg)] text-[var(--warning-fg)]" },
  ready: { label: "可領取", className: "bg-[var(--success-bg)] text-[var(--success-fg)]" },
  completed: { label: "已完成", className: "bg-slate-100 text-slate-600" },
  cancelled: { label: "已取消", className: "bg-[var(--error-bg)] text-[var(--error-fg)]" },
};

async function getOrders() {
  if (!SERVICES.order) return MOCK_ORDERS;

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(serviceUrl(SERVICES.order, ENDPOINTS.orders), { token });
    if (!res.ok) return MOCK_ORDERS;
    const data = await jsonOrEmpty(res);
    return Array.isArray(data) ? data : data.orders || MOCK_ORDERS;
  } catch {
    return MOCK_ORDERS;
  }
}

function statusMeta(status) {
  return STATUS_META[status] || { label: status || "未知", className: "bg-slate-100 text-slate-600" };
}

function formatDate(date) {
  if (!date) return "-";
  return new Intl.DateTimeFormat("zh-TW", {
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).format(new Date(date));
}

export default async function OrdersPage({ searchParams }) {
  const params = await searchParams;
  const status = params?.status || "all";
  const orders = await getOrders();
  const filteredOrders =
    status === "all" ? orders : orders.filter((order) => order.status === status);

  return (
    <div className="w-full space-y-6">
      <section className="surface-panel rounded-lg px-4 py-5 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--teal-600)]">
          Order Control
        </p>
        <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-black text-[var(--navy-900)]">歷史訂單</h1>
            {/* 💡 順手修正：調整為符合商家的操作敘述 */}
            <p className="mt-2 text-sm text-slate-600">
              查看今日與歷史訂單狀態，進入明細控制台可進行接單、通知出餐、核銷或拒單。
            </p>
          </div>
          <form className="flex gap-2">
            <select
              name="status"
              defaultValue={status}
              className="min-h-10 rounded-md border border-[var(--line)] bg-white px-3 text-sm outline-none focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
            >
              <option value="all">全部狀態</option>
              <option value="ordered">新訂單</option>
              <option value="preparing">製作中</option>
              <option value="ready">可領取</option>
              <option value="completed">已完成</option>
              <option value="cancelled">已取消</option>
            </select>
            <button className="rounded-md bg-[var(--navy-600)] px-4 text-sm font-bold text-white hover:bg-[var(--navy-800)]">
              篩選
            </button>
          </form>
        </div>
      </section>

      <section className="surface-panel overflow-hidden rounded-lg">
        {/* 桌機版表格 */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-[var(--navy-50)] text-xs font-bold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">訂單編號</th>
                <th className="px-5 py-3">日期</th>
                <th className="px-5 py-3">餐點</th>
                <th className="px-5 py-3">商家</th>
                <th className="px-5 py-3">金額</th>
                <th className="px-5 py-3">狀態</th>
                <th className="px-5 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((order) => {
                const meta = statusMeta(order.status);
                return (
                  <tr key={order.id} className="hover:bg-[var(--surface-muted)]">
                    <td className="px-5 py-4 font-semibold text-[var(--navy-900)]">{order.id}</td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(order.order_date)}</td>
                    <td className="px-5 py-4 font-semibold text-slate-900">{order.menu_name}</td>
                    <td className="px-5 py-4 text-slate-600">{order.vendor_name}</td>
                    <td className="px-5 py-4 font-bold text-[var(--navy-600)]">
                      ${order.total_amount ?? order.price}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${meta.className}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {/* 💡 修正地方 1：桌機版「查看」按鈕補上 /vendor 前綴 */}
                      <Link
                        href={`/vendor/orders/${order.id}`}
                        className="rounded-md border border-[var(--navy-100)] px-3 py-2 text-sm font-bold text-[var(--navy-600)] hover:bg-[var(--navy-50)]"
                      >
                        查看
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 手機版卡片 */}
        <div className="grid gap-3 p-4 lg:hidden">
          {filteredOrders.map((order) => {
            const meta = statusMeta(order.status);
            return (
              <article key={order.id} className="rounded-lg border border-[var(--line)] bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-[var(--navy-900)]">{order.menu_name}</p>
                    <p className="mt-1 text-sm text-slate-500">{order.vendor_name}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${meta.className}`}>
                    {meta.label}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-slate-500">{formatDate(order.order_date)}</span>
                  <span className="font-black text-[var(--navy-600)]">${order.total_amount ?? order.price}</span>
                </div>
                {/* 💡 修正地方 2：手機版「查看訂單」按鈕補上 /vendor 前綴 */}
                <Link
                  href={`/vendor/orders/${order.id}`}
                  className="mt-4 inline-flex w-full justify-center rounded-md bg-[var(--navy-600)] px-3 py-2 text-sm font-bold text-white text-center"
                >
                  查看訂單
                </Link>
              </article>
            );
          })}
        </div>

        {!filteredOrders.length && (
          <div className="p-8 text-center text-sm text-slate-500">目前沒有符合條件的訂單。</div>
        )}
      </section>
    </div>
  );
}