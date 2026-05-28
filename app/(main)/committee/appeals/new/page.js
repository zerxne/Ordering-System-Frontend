"use client";
// committee/appeals/new/page.js - 福委會代建申訴案件
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const REASONS = [
  { value: "wrong_item",    label: "餐點內容不符" },
  { value: "late_delivery", label: "送達延遲" },
  { value: "payment_issue", label: "薪資扣款問題" },
  { value: "cancel_issue",  label: "取消訂單問題" },
  { value: "other",         label: "其他" },
];

const STATUS_OPTIONS = [
  { value: "open",    label: "待處理" },
  { value: "pending", label: "審核中" },
];

export default function NewAppealPage() {
  const router = useRouter();
  const [orders, setOrders]   = useState([]);
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice]   = useState("");
  const [error, setError]     = useState("");

  const [form, setForm] = useState({
    employeeId:  "",
    orderId:     "",
    reason:      "wrong_item",
    status:      "open",
    message:     "",
    assignee:    "",
    priority:    "normal",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/orders").then((r) => r.json()).catch(() => []),
      fetch("/api/iam/users").then((r) => r.json()).catch(() => []),
    ]).then(([orderData, userData]) => {
      const orderList = Array.isArray(orderData) ? orderData : orderData.orders || [];
      const userList  = Array.isArray(userData)  ? userData  : userData.users  || [];
      setOrders(orderList);
      setUsers(userList);
    });
  }, []);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");

    try {
      const res = await fetch("/api/appeals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee_id: form.employeeId,
          order_id:    form.orderId,
          reason:      form.reason,
          status:      form.status,
          message:     form.message,
          assignee:    form.assignee || undefined,
          priority:    form.priority,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) throw new Error(data.message || "建立失敗");

      setNotice(`案件已建立，編號：${data.id || data.appealId || "–"}`);
      setTimeout(() => router.push("/committee/appeals"), 1500);
    } catch (err) {
      setError(err.message || "建立失敗，請稍後再試");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-6">

      {/* 標題 */}
      <section className="surface-panel rounded-lg px-4 py-5 sm:px-6 lg:px-7">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/committee/appeals" className="hover:text-[var(--teal-600)]">申訴案件</Link>
          <span>/</span>
          <span className="font-semibold text-[var(--navy-900)]">新增案件</span>
        </div>
        <h1 className="mt-3 text-3xl font-black text-[var(--navy-900)]">新增申訴案件</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          由福委會代為建立申訴，並可直接設定初始狀態與分派委員。
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">

        {/* 左側：流程說明 */}
        <div className="space-y-4">
          <div className="rounded-lg bg-[var(--navy-900)] p-5 text-white">
            <p className="text-sm font-bold text-[var(--teal-200)]">申訴流程</p>
            <div className="mt-5 space-y-4 text-sm">
              {[
                { step: "1", label: "福委會建立案件",       active: true },
                { step: "2", label: "委員審核與分派" },
                { step: "3", label: "通知商家或薪資系統" },
                { step: "4", label: "員工收到處理結果" },
              ].map(({ step, label, active }) => (
                <div key={step} className="flex items-center gap-3">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black ${
                    active ? "bg-[var(--teal-200)] text-[var(--navy-900)]" : "bg-white/10 text-white/70"
                  }`}>
                    {step}
                  </span>
                  <span className={active ? "font-bold text-white" : "text-white/70"}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 優先級說明 */}
          <div className="surface-panel rounded-lg p-5">
            <p className="text-sm font-bold text-slate-500">優先級說明</p>
            <div className="mt-3 space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-slate-400" />
                <span><strong>一般</strong> — 一週內處理</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-yellow-400" />
                <span><strong>緊急</strong> — 三天內處理</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                <span><strong>最高</strong> — 24 小時內處理</span>
              </div>
            </div>
          </div>
        </div>

        {/* 右側：表單 */}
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

          {/* 員工 / 訂單 */}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">申訴員工</span>
              <select
                value={form.employeeId}
                onChange={(e) => updateField("employeeId", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                <option value="">— 請選擇員工 —</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>#{u.id} {u.email}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">關聯訂單</span>
              <select
                value={form.orderId}
                onChange={(e) => updateField("orderId", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                <option value="">— 請選擇訂單（選填）—</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>#{o.id} {o.menu_name ?? ""}</option>
                ))}
              </select>
            </label>
          </div>

          {/* 申訴類型 / 初始狀態 */}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">申訴類型</span>
              <select
                value={form.reason}
                onChange={(e) => updateField("reason", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                {REASONS.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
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
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>

          {/* 分派委員 / 優先級 */}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">分派委員（選填）</span>
              <select
                value={form.assignee}
                onChange={(e) => updateField("assignee", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                <option value="">— 暫不分派 —</option>
                {users.filter((u) => u.role === "admin").map((u) => (
                  <option key={u.id} value={u.id}>{u.email}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">優先級</span>
              <select
                value={form.priority}
                onChange={(e) => updateField("priority", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                <option value="normal">一般</option>
                <option value="urgent">緊急</option>
                <option value="critical">最高</option>
              </select>
            </label>
          </div>

          {/* 問題描述 */}
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">
              問題描述 <span className="text-red-500">*</span>
            </span>
            <textarea
              rows={6}
              required
              value={form.message}
              onChange={(e) => updateField("message", e.target.value)}
              placeholder="請描述員工反映的問題，包含發生時間、餐點狀況或扣款金額..."
              className="w-full resize-none rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
            />
          </label>

          {/* 送出 / 取消 */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="min-h-11 flex-1 rounded-md bg-[var(--navy-600)] px-6 text-sm font-bold text-white transition hover:bg-[var(--navy-800)] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {loading ? "建立中..." : "建立案件"}
            </button>
            <Link
              href="/committee/appeals"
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