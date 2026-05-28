"use client";

import { useEffect, useState } from "react";

const reasons = [
  { value: "wrong_item", label: "餐點內容不符" },
  { value: "late_delivery", label: "送達延遲" },
  { value: "payment_issue", label: "薪資扣款問題" },
  { value: "cancel_issue", label: "取消訂單問題" },
  { value: "other", label: "其他" },
];

export default function AppealPage() {
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    orderId: "",
    reason: "wrong_item",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await fetch("/api/orders");
        const data = await res.json().catch(() => []);
        const list = Array.isArray(data) ? data : data.orders || [];
        setOrders(list);
        if (list[0]) setForm((current) => ({ ...current, orderId: list[0].id }));
      } catch {
        setOrders([]);
      }
    }

    loadOrders();
  }, []);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submitAppeal(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");

    try {
      const res = await fetch("/api/appeals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: form.orderId,
          order_id: form.orderId,
          reason: form.reason,
          message: form.message,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "申訴送出失敗");
      }

      setNotice(`申訴已送出，案件編號：${data.id || data.appealId || "待後端回填"}`);
      setForm((current) => ({ ...current, message: "" }));
    } catch (err) {
      setError(err.message || "申訴送出失敗");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      <section className="surface-panel rounded-lg px-4 py-5 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--teal-600)]">Appeal</p>
        <h1 className="mt-2 text-3xl font-black text-[var(--navy-900)]">訂單申訴</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          針對餐點、取消或薪資扣款問題建立案件，之後可串接福委會委員端處理流程。
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="rounded-lg bg-[var(--navy-900)] p-5 text-white">
          <p className="text-sm font-bold text-[var(--teal-200)]">流程狀態</p>
          <div className="mt-5 space-y-4 text-sm">
            <Step index="1" label="員工送出申訴" active />
            <Step index="2" label="福委會委員審核" />
            <Step index="3" label="通知商家或薪資系統" />
            <Step index="4" label="員工收到處理結果" />
          </div>
        </div>

        <form onSubmit={submitAppeal} className="surface-panel rounded-lg p-5">
          {notice && (
            <div className="mb-4 rounded-md bg-[var(--success-bg)] px-3 py-2 text-sm font-medium text-[var(--success-fg)]">
              {notice}
            </div>
          )}
          {error && (
            <div className="mb-4 rounded-md bg-[var(--error-bg)] px-3 py-2 text-sm font-medium text-[var(--error-fg)]">
              {error}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">關聯訂單</span>
              <select
                value={form.orderId}
                onChange={(e) => updateField("orderId", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                {orders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.id} - {order.menu_name}
                  </option>
                ))}
                {!orders.length && <option value="">目前沒有可選訂單</option>}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">申訴類型</span>
              <select
                value={form.reason}
                onChange={(e) => updateField("reason", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                {reasons.map((reason) => (
                  <option key={reason.value} value={reason.value}>
                    {reason.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-4 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">問題描述</span>
            <textarea
              rows="7"
              value={form.message}
              onChange={(e) => updateField("message", e.target.value)}
              required
              placeholder="請描述發生時間、餐點狀況或扣款問題"
              className="w-full resize-none rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
            />
          </label>

          <button
            disabled={loading || !form.orderId}
            className="mt-5 min-h-11 w-full rounded-md bg-[var(--navy-600)] px-6 text-sm font-bold text-white transition hover:bg-[var(--navy-800)] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {loading ? "送出中..." : "送出申訴"}
          </button>
        </form>
      </section>
    </div>
  );
}

function Step({ index, label, active }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black ${
          active ? "bg-[var(--teal-200)] text-[var(--navy-900)]" : "bg-white/10 text-white/70"
        }`}
      >
        {index}
      </span>
      <span className={active ? "font-bold text-white" : "text-white/70"}>{label}</span>
    </div>
  );
}
