"use client";
// committee/incidents/new/page.js - 新增帳務事件
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const INCIDENT_TYPES = [
  { value: "overcharge",  label: "多扣款" },
  { value: "undercharge", label: "少扣款" },
  { value: "refund",      label: "退款申請" },
  { value: "duplicate",   label: "重複扣款" },
  { value: "other",       label: "其他" },
];

export default function NewIncidentPage() {
  const router  = useRouter();
  const [users,   setUsers]   = useState([]);
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice,  setNotice]  = useState("");
  const [error,   setError]   = useState("");

  const [form, setForm] = useState({
    title:       "",
    type:        "overcharge",
    employeeId:  "",
    orderId:     "",
    amount:      "",
    description: "",
    status:      "open",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/iam/users").then((r) => r.json()).catch(() => []),
      fetch("/api/orders").then((r)  => r.json()).catch(() => []),
    ]).then(([u, o]) => {
      setUsers(Array.isArray(u)  ? u : u.users  || []);
      setOrders(Array.isArray(o) ? o : o.orders || []);
    });
  }, []);

  function updateField(f, v) {
    setForm((prev) => ({ ...prev, [f]: v }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/billing/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title:       form.title,
          type:        form.type,
          employee_id: form.employeeId || undefined,
          order_id:    form.orderId    || undefined,
          amount:      Number(form.amount) || 0,
          description: form.description,
          status:      form.status,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "建立失敗");
      setNotice(`事件已建立，編號：${data.id || "–"}`);
      setTimeout(() => router.push("/committee/incidents"), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-6">

      {/* 標題 */}
      <section className="surface-panel rounded-lg px-4 py-5 sm:px-6 lg:px-7">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/committee/incidents" className="hover:text-[var(--teal-600)]">帳務事件</Link>
          <span>/</span>
          <span className="font-semibold text-[var(--navy-900)]">新增事件</span>
        </div>
        <h1 className="mt-3 text-3xl font-black text-[var(--navy-900)]">新增帳務事件</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          記錄多扣款、退款申請或其他帳務異常，方便後續追蹤與處理。
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">

        {/* 左側說明 */}
        <div className="space-y-4">
          <div className="rounded-lg bg-[var(--navy-900)] p-5 text-white">
            <p className="text-sm font-bold text-[var(--teal-200)]">常見事件類型</p>
            <div className="mt-4 space-y-3 text-sm">
              {[
                { icon: "↑", label: "多扣款",   desc: "實際扣款超過應付金額" },
                { icon: "↓", label: "少扣款",   desc: "應扣款項未確實扣除" },
                { icon: "↩", label: "退款申請", desc: "員工申請退回已扣款項" },
                { icon: "⟳", label: "重複扣款", desc: "同一筆訂單被扣款兩次以上" },
              ].map(({ icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-black">
                    {icon}
                  </span>
                  <div>
                    <p className="font-bold text-white">{label}</p>
                    <p className="text-xs text-white/60">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-panel rounded-lg p-5">
            <p className="text-sm font-bold text-slate-500">金額填寫說明</p>
            <p className="mt-2 text-xs leading-5 text-slate-600">
              請填入<strong>異常金額</strong>而非訂單總額。
              例如：訂單 $120 實際扣款 $140，填入 <strong>20</strong> 元。
            </p>
          </div>
        </div>

        {/* 表單 */}
        <form onSubmit={handleSubmit} className="surface-panel rounded-lg p-6 space-y-5">

          {notice && (
            <div className="rounded-md bg-[var(--success-bg,#f0fdf4)] px-4 py-3 text-sm font-medium text-[var(--success-fg,#166534)]">
              ✅ {notice}
            </div>
          )}
          {error && (
            <div className="rounded-md bg-[var(--error-bg,#fef2f2)] px-4 py-3 text-sm font-medium text-[var(--error-fg,#991b1b)]">
              ❌ {error}
            </div>
          )}

          {/* 事件標題 */}
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">
              事件標題 <span className="text-red-500">*</span>
            </span>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="例：2025/06 薪資多扣 $50"
              className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
            />
          </label>

          {/* 類型 / 狀態 */}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">事件類型</span>
              <select
                value={form.type}
                onChange={(e) => updateField("type", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                {INCIDENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">初始狀態</span>
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                <option value="open">待處理</option>
                <option value="resolved">已解決</option>
              </select>
            </label>
          </div>

          {/* 員工 / 訂單 */}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">相關員工（選填）</span>
              <select
                value={form.employeeId}
                onChange={(e) => updateField("employeeId", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                <option value="">— 請選擇 —</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>#{u.id} {u.email}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">關聯訂單（選填）</span>
              <select
                value={form.orderId}
                onChange={(e) => updateField("orderId", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                <option value="">— 請選擇 —</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>#{o.id} {o.menu_name ?? ""}</option>
                ))}
              </select>
            </label>
          </div>

          {/* 異常金額 */}
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">
              異常金額（元）<span className="text-red-500">*</span>
            </span>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">$</span>
              <input
                type="number"
                min={0}
                required
                value={form.amount}
                onChange={(e) => updateField("amount", e.target.value)}
                placeholder="0"
                className="w-full rounded-md border border-[var(--line)] bg-white py-2.5 pl-7 pr-3 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              />
            </div>
          </label>

          {/* 事件描述 */}
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">
              事件描述 <span className="text-red-500">*</span>
            </span>
            <textarea
              rows={5}
              required
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="請描述帳務異常的詳細情況，包含日期、訂單號碼、正確與錯誤金額..."
              className="w-full resize-none rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
            />
          </label>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="min-h-11 flex-1 rounded-md bg-[var(--navy-600)] px-6 text-sm font-bold text-white transition hover:bg-[var(--navy-800)] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {loading ? "建立中..." : "建立事件"}
            </button>
            <Link
              href="/committee/incidents"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--line)] px-6 text-sm font-semibold text-slate-600 transition hover:bg-[var(--surface-muted)]"
            >
              取消
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}