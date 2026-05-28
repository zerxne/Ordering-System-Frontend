"use client";
// committee/incidents/[id]/page.js - 帳務事件詳情與狀態管理
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const STATUS_META = {
  open:     { label: "待處理", color: "bg-red-50 text-red-500 border-red-200" },
  resolved: { label: "已解決", color: "bg-[var(--teal-50)] text-[var(--teal-600)] border-[var(--teal-400)]" },
  closed:   { label: "已關閉", color: "bg-slate-100 text-slate-400 border-slate-200" },
};

const TYPE_LABEL = {
  overcharge:  "多扣款",
  undercharge: "少扣款",
  refund:      "退款申請",
  duplicate:   "重複扣款",
  other:       "其他",
};

export default function IncidentDetailPage() {
  const { id }  = useParams();
  const [incident, setIncident] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [note,     setNote]     = useState("");
  const [notice,   setNotice]   = useState("");
  const [error,    setError]    = useState("");

  useEffect(() => {
    fetch(`/api/billing/incidents/${id}`)
      .then((r) => r.json()).catch(() => null)
      .then((data) => { setIncident(data); setFetching(false); });
  }, [id]);

  async function updateStatus(newStatus) {
    setSaving(true); setError(""); setNotice("");
    try {
      const res = await fetch(`/api/billing/incidents/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "更新失敗");
      setIncident((prev) => ({ ...prev, status: newStatus }));
      setNotice(`狀態已更新為「${STATUS_META[newStatus]?.label ?? newStatus}」`);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function addNote(e) {
    e.preventDefault();
    if (!note.trim()) return;
    setSaving(true); setError("");
    try {
      const res = await fetch(`/api/billing/incidents/${id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "新增備註失敗");
      setIncident((prev) => ({ ...prev, notes: [...(prev.notes ?? []), data] }));
      setNote(""); setNotice("備註已新增");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  if (fetching) return <div className="flex h-64 items-center justify-center"><p className="text-sm text-slate-400">載入中...</p></div>;

  if (!incident) return (
    <div className="surface-panel rounded-lg px-6 py-12 text-center">
      <p className="text-sm font-bold text-slate-400">找不到事件 #{id}</p>
      <Link href="/committee/incidents" className="mt-3 inline-block text-xs font-semibold text-[var(--teal-600)] hover:underline">← 返回列表</Link>
    </div>
  );

  const statusMeta = STATUS_META[incident.status] ?? { label: incident.status, color: "bg-slate-100 text-slate-500 border-slate-200" };
  const isClosed   = ["resolved", "closed"].includes(incident.status);

  return (
    <div className="w-full space-y-6">

      {/* 標題 */}
      <section className="surface-panel rounded-lg px-4 py-5 sm:px-6 lg:px-7">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/committee/incidents" className="hover:text-[var(--teal-600)]">帳務事件</Link>
          <span>/</span>
          <span className="font-semibold text-[var(--navy-900)]">{incident.id}</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-black text-[var(--navy-900)]">{incident.title || `事件 ${incident.id}`}</h1>
          <span className={`rounded-full border px-3 py-1 text-sm font-bold ${statusMeta.color}`}>{statusMeta.label}</span>
        </div>
        <p className="mt-2 text-2xl font-black text-[var(--warning-fg)]">
          ${Number(incident.amount ?? 0).toLocaleString()}
        </p>
      </section>

      {notice && <div className="rounded-md bg-[var(--success-bg,#f0fdf4)] px-4 py-3 text-sm font-medium text-[var(--success-fg,#166534)]">✅ {notice}</div>}
      {error   && <div className="rounded-md bg-[var(--error-bg,#fef2f2)] px-4 py-3 text-sm font-medium text-[var(--error-fg,#991b1b)]">❌ {error}</div>}

      <section className="grid gap-6 lg:grid-cols-[1fr_0.75fr]">

        {/* 左欄 */}
        <div className="space-y-6">

          {/* 事件資訊 */}
          <div className="surface-panel overflow-hidden rounded-lg">
            <div className="border-b border-[var(--line)] px-5 py-4">
              <p className="text-sm font-bold text-slate-500">事件資訊</p>
              <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">帳務明細</h2>
            </div>
            <dl className="divide-y divide-slate-100">
              <InfoRow label="事件類型">{TYPE_LABEL[incident.type] ?? incident.type ?? "-"}</InfoRow>
              <InfoRow label="相關員工">{incident.employee_name || incident.employee_id || "-"}</InfoRow>
              <InfoRow label="關聯訂單">
                {incident.order_id
                  ? <Link href={`/committee/incidents`} className="font-semibold text-[var(--teal-600)] hover:underline">#{incident.order_id}</Link>
                  : "-"}
              </InfoRow>
              <InfoRow label="異常金額">
                <span className="font-black text-[var(--warning-fg)]">${Number(incident.amount ?? 0).toLocaleString()}</span>
              </InfoRow>
              <InfoRow label="建立時間">
                {incident.created_at ? new Date(incident.created_at).toLocaleString("zh-TW") : "-"}
              </InfoRow>
            </dl>
            {incident.description && (
              <div className="border-t border-[var(--line)] px-5 py-4">
                <p className="mb-2 text-sm font-semibold text-slate-700">事件描述</p>
                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{incident.description}</p>
              </div>
            )}
          </div>

          {/* 備註 */}
          <div className="surface-panel overflow-hidden rounded-lg">
            <div className="border-b border-[var(--line)] px-5 py-4">
              <p className="text-sm font-bold text-slate-500">處理記錄</p>
              <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">委員備註</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {(incident.notes ?? []).length > 0
                ? (incident.notes ?? []).map((n, i) => (
                  <div key={n.id ?? i} className="px-5 py-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-slate-600">{n.author || "委員"}</span>
                      <span>·</span>
                      <span>{n.created_at ? new Date(n.created_at).toLocaleString("zh-TW") : ""}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700">{n.content}</p>
                  </div>
                ))
                : <p className="px-5 py-6 text-center text-xs text-slate-400">尚無備註</p>}
            </div>
            <form onSubmit={addNote} className="border-t border-[var(--line)] p-5">
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="輸入處理備註..."
                className="w-full resize-none rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              />
              <button
                type="submit"
                disabled={saving || !note.trim()}
                className="mt-3 rounded-md border border-[var(--line)] bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-[var(--surface-muted)] disabled:opacity-50"
              >
                新增備註
              </button>
            </form>
          </div>
        </div>

        {/* 右欄 */}
        <div className="space-y-6">

          {/* 狀態操作 */}
          <div className="surface-panel overflow-hidden rounded-lg">
            <div className="border-b border-[var(--line)] px-5 py-4">
              <p className="text-sm font-bold text-slate-500">事件操作</p>
              <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">更新狀態</h2>
            </div>
            <div className="p-5 space-y-3">
              {!isClosed ? (
                <>
                  <ActionBtn label="標記為已解決" desc="帳務問題已處理完畢" tone="teal"  onClick={() => updateStatus("resolved")} disabled={saving} />
                  <ActionBtn label="關閉事件"     desc="結束追蹤此帳務事件" tone="slate" onClick={() => updateStatus("closed")}   disabled={saving} />
                </>
              ) : (
                <div className="rounded-md bg-slate-50 px-4 py-3 text-center text-sm text-slate-500">
                  此事件已結案
                </div>
              )}
            </div>
          </div>

          {/* 快速導覽 */}
          <div className="surface-panel rounded-lg p-5 space-y-2">
            <p className="text-sm font-bold text-slate-500">快速導覽</p>
            <Link href="/committee/incidents" className="flex items-center gap-2 rounded-md border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-[var(--surface-muted)]">
              ← 返回帳務列表
            </Link>
            <Link href="/committee/incidents/new" className="flex items-center gap-2 rounded-md border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-[var(--surface-muted)]">
              + 建立新事件
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function InfoRow({ label, children }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-4 px-5 py-3.5">
      <dt className="text-sm font-semibold text-slate-500">{label}</dt>
      <dd className="text-sm text-slate-700">{children}</dd>
    </div>
  );
}

function ActionBtn({ label, desc, tone, onClick, disabled }) {
  const styles = {
    teal:  "border-[var(--teal-400)] text-[var(--teal-600)] hover:bg-[var(--teal-50)]",
    red:   "border-red-200 text-red-500 hover:bg-red-50",
    slate: "border-slate-200 text-slate-500 hover:bg-slate-50",
  };
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`w-full rounded-md border px-4 py-3 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[tone] ?? styles.slate}`}>
      <p className="text-sm font-bold">{label}</p>
      <p className="mt-0.5 text-xs opacity-70">{desc}</p>
    </button>
  );
}