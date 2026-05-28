"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const STATUS_LABELS = {
  pending: "待確認",
  ordered: "已下單",
  preparing: "製作中",
  ready: "可領取",
  completed: "已完成",
  cancelled: "已取消",
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [form, setForm] = useState({ quantity: "1", pickupTime: "12:20", note: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadOrder() {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(`/api/orders/${id}`);
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data.message || "讀取訂單失敗");
        }

        if (!ignore) {
          setOrder(data);
          setForm({
            quantity: String(data.quantity ?? 1),
            pickupTime: data.pickup_time || data.pickupTime || "12:20",
            note: data.note || "",
          });
        }
      } catch (err) {
        if (!ignore) setError(err.message || "讀取訂單失敗");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    if (id) loadOrder();
    return () => {
      ignore = true;
    };
  }, [id]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function updateOrder(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quantity: Number(form.quantity),
          pickup_time: form.pickupTime,
          note: form.note,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "更新失敗");
      }

      setOrder(data);
      setMessage("訂單已更新");
      router.refresh();
    } catch (err) {
      setError(err.message || "更新失敗");
    } finally {
      setSaving(false);
    }
  }

  async function cancelOrder() {
    if (!window.confirm("確定要取消這筆訂單嗎？")) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "取消失敗");
      }

      setOrder((current) => ({ ...current, ...data, status: data.status || "cancelled" }));
      setMessage("訂單已取消");
      router.refresh();
    } catch (err) {
      setError(err.message || "取消失敗");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="surface-panel rounded-lg p-8 text-sm text-slate-500">訂單讀取中...</div>;
  }

  if (error && !order) {
    return (
      <div className="surface-panel rounded-lg p-8">
        <p className="text-sm font-semibold text-[var(--error-fg)]">{error}</p>
        <Link href="/orders" className="mt-4 inline-flex text-sm font-bold text-[var(--navy-600)]">
          返回歷史訂單
        </Link>
      </div>
    );
  }

  const locked = ["cancelled", "completed"].includes(order?.status);

  return (
    <div className="w-full space-y-6">
      <section className="surface-panel rounded-lg px-4 py-5 sm:px-6 lg:px-8">
        <Link href="/orders" className="text-sm font-bold text-[var(--navy-600)] hover:underline">
          返回歷史訂單
        </Link>
        <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--teal-600)]">
              Order Detail
            </p>
            <h1 className="mt-2 text-3xl font-black text-[var(--navy-900)]">{order.id}</h1>
          </div>
          <span className="inline-flex w-fit rounded-full bg-[var(--navy-50)] px-3 py-1.5 text-sm font-bold text-[var(--navy-600)]">
            {STATUS_LABELS[order.status] || order.status || "未知"}
          </span>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="surface-panel rounded-lg p-5">
          <p className="text-sm font-bold text-slate-500">餐點資訊</p>
          <h2 className="mt-2 text-2xl font-black text-[var(--navy-900)]">{order.menu_name}</h2>
          <dl className="mt-5 grid gap-4 text-sm">
            <Info label="商家" value={order.vendor_name} />
            <Info label="日期" value={order.order_date} />
            <Info label="單價" value={`$${order.price}`} />
            <Info label="總金額" value={`$${order.total_amount ?? order.price * order.quantity}`} />
          </dl>
        </div>

        <form onSubmit={updateOrder} className="surface-panel rounded-lg p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-slate-500">修改訂單</p>
              <h2 className="mt-1 text-2xl font-black text-[var(--navy-900)]">數量、領餐時間與備註</h2>
            </div>
            <button
              type="button"
              onClick={cancelOrder}
              disabled={saving || locked}
              className="rounded-md border border-[var(--error-fg)]/30 px-4 py-2 text-sm font-bold text-[var(--error-fg)] transition hover:bg-[var(--error-bg)] disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
            >
              取消訂單
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-md bg-[var(--error-bg)] px-3 py-2 text-sm font-medium text-[var(--error-fg)]">
              {error}
            </div>
          )}
          {message && (
            <div className="mt-4 rounded-md bg-[var(--success-bg)] px-3 py-2 text-sm font-medium text-[var(--success-fg)]">
              {message}
            </div>
          )}

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">數量</span>
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => updateField("quantity", e.target.value)}
                disabled={locked}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50 disabled:bg-slate-100"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">領餐時間</span>
              <input
                type="time"
                value={form.pickupTime}
                onChange={(e) => updateField("pickupTime", e.target.value)}
                disabled={locked}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50 disabled:bg-slate-100"
              />
            </label>
          </div>

          <label className="mt-4 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">備註</span>
            <textarea
              rows="4"
              value={form.note}
              onChange={(e) => updateField("note", e.target.value)}
              disabled={locked}
              placeholder="例如：少飯、不要辣、晚一點領"
              className="w-full resize-none rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50 disabled:bg-slate-100"
            />
          </label>

          <button
            type="submit"
            disabled={saving || locked}
            className="mt-5 min-h-11 w-full rounded-md bg-[var(--navy-600)] px-6 text-sm font-bold text-white transition hover:bg-[var(--navy-800)] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {saving ? "處理中..." : locked ? "此訂單不可修改" : "儲存修改"}
          </button>
        </form>
      </section>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-bold text-slate-900">{value || "-"}</dd>
    </div>
  );
}
