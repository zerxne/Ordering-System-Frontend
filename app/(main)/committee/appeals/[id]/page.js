"use client";
// committee/appeals/[id]/page.js - 申訴案件詳情，福委會可審核、更新狀態、留備註
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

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

const PRIORITY_META = {
  normal:   { label: "一般",   color: "bg-slate-100 text-slate-500" },
  urgent:   { label: "緊急",   color: "bg-yellow-50 text-yellow-600" },
  critical: { label: "最高",   color: "bg-red-50 text-red-500" },
};

export default function AppealDetailPage() {
  const { id } = useParams();
  const router  = useRouter();

  const [appeal,  setAppeal]  = useState(null);
  const [fetching, setFetching] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [notice,  setNotice]  = useState("");
  const [error,   setError]   = useState("");
  const [note,    setNote]    = useState("");

  useEffect(() => {
    fetch(`/api/appeals/${id}`)
      .then((r) => r.json())
      .catch(() => null)
      .then((data) => {
        setAppeal(data);
        setFetching(false);
      });
  }, [id]);

  async function updateStatus(newStatus) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/appeals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "更新失敗");
      setAppeal((prev) => ({ ...prev, status: newStatus }));
      setNotice(`狀態已更新為「${STATUS_META[newStatus]?.label ?? newStatus}」`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function addNote(e) {
    e.preventDefault();
    if (!note.trim()) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/appeals/${id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "備註新增失敗");
      setAppeal((prev) => ({
        ...prev,
        notes: [...(prev.notes ?? []), data],
      }));
      setNote("");
      setNotice("備註已新增");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (fetching) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-slate-400">載入中...</p>
      </div>
    );
  }

  if (!appeal) {
    return (
      <div className="surface-panel rounded-lg px-6 py-12 text-center">
        <p className="text-sm font-bold text-slate-400">找不到案件 #{id}</p>
        <Link href="/committee/appeals" className="mt-3 inline-block text-xs font-semibold text-[var(--teal-600)] hover:underline">
          ← 返回列表
        </Link>
      </div>
    );
  }

  const statusMeta   = STATUS_META[appeal.status]   ?? { label: appeal.status, color: "bg-slate-100 text-slate-500 border-slate-200" };
  const priorityMeta = PRIORITY_META[appeal.priority] ?? PRIORITY_META.normal;
  const isClosed     = ["resolved", "rejected", "closed"].includes(appeal.status);

  return (
    <div className="w-full space-y-6">

      {/* 標題 */}
      <section className="surface-panel rounded-lg px-4 py-5 sm:px-6 lg:px-7">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/committee/appeals" className="hover:text-[var(--teal-600)]">申訴案件</Link>
          <span>/</span>
          <span className="font-semibold text-[var(--navy-900)]">{appeal.id}</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-black text-[var(--navy-900)]">案件 {appeal.id}</h1>
          <span className={`rounded-full border px-3 py-1 text-sm font-bold ${statusMeta.color}`}>
            {statusMeta.label}
          </span>
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${priorityMeta.color}`}>
            {priorityMeta.label}優先
          </span>
        </div>
      </section>

      {/* 通知列 */}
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

      <section className="grid gap-6 lg:grid-cols-[1fr_0.75fr]">

        {/* 左欄：案件資訊 + 備註 */}
        <div className="space-y-6">

          {/* 案件資訊 */}
          <div className="surface-panel rounded-lg overflow-hidden">
            <div className="border-b border-[var(--line)] px-5 py-4">
              <p className="text-sm font-bold text-slate-500">案件資訊</p>
              <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">申訴內容</h2>
            </div>
            <dl className="divide-y divide-slate-100">
              <InfoRow label="申訴人">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--navy-50)] text-xs font-black text-[var(--navy-600)]">
                    {(appeal.employee_name?.[0] ?? "?").toUpperCase()}
                  </span>
                  <span>{appeal.employee_name || appeal.employee_id || "-"}</span>
                </div>
              </InfoRow>
              <InfoRow label="關聯訂單">
                {appeal.order_id
                  ? <Link href={`/committee/orders/${appeal.order_id}`} className="font-semibold text-[var(--teal-600)] hover:underline">#{appeal.order_id}</Link>
                  : "-"}
              </InfoRow>
              <InfoRow label="申訴類型">
                {REASON_LABEL[appeal.reason] ?? appeal.reason ?? "-"}
              </InfoRow>
              <InfoRow label="提交時間">
                {appeal.created_at
                  ? new Date(appeal.created_at).toLocaleString("zh-TW")
                  : "-"}
              </InfoRow>
              {appeal.assignee && (
                <InfoRow label="負責委員">{appeal.assignee}</InfoRow>
              )}
            </dl>
            <div className="border-t border-[var(--line)] px-5 py-4">
              <p className="mb-2 text-sm font-semibold text-slate-700">問題描述</p>
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                {appeal.message || appeal.description || "（無描述）"}
              </p>
            </div>
          </div>

          {/* 備註區 */}
          <div className="surface-panel rounded-lg overflow-hidden">
            <div className="border-b border-[var(--line)] px-5 py-4">
              <p className="text-sm font-bold text-slate-500">處理記錄</p>
              <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">委員備註</h2>
            </div>

            {/* 備註列表 */}
            <div className="divide-y divide-slate-100">
              {(appeal.notes ?? []).length > 0
                ? (appeal.notes ?? []).map((n, i) => (
                  <div key={n.id ?? i} className="px-5 py-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-slate-600">{n.author || "委員"}</span>
                      <span>·</span>
                      <span>{n.created_at ? new Date(n.created_at).toLocaleString("zh-TW") : ""}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700">{n.content}</p>
                  </div>
                ))
                : (
                  <p className="px-5 py-6 text-center text-xs text-slate-400">尚無備註</p>
                )}
            </div>

            {/* 新增備註 */}
            <form onSubmit={addNote} className="border-t border-[var(--line)] p-5">
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="輸入處理備註或審核意見..."
                className="w-full resize-none rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              />
              <button
                type="submit"
                disabled={saving || !note.trim()}
                className="mt-3 rounded-md border border-[var(--line)] bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                新增備註
              </button>
            </form>
          </div>

        </div>

        {/* 右欄：狀態操作 */}
        <div className="space-y-6">

          {/* 狀態更新 */}
          <div className="surface-panel rounded-lg overflow-hidden">
            <div className="border-b border-[var(--line)] px-5 py-4">
              <p className="text-sm font-bold text-slate-500">案件操作</p>
              <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">更新狀態</h2>
            </div>
            <div className="p-5 space-y-3">
              {!isClosed ? (
                <>
                  {appeal.status !== "pending" && (
                    <ActionBtn
                      label="標記為審核中"
                      desc="開始審核此申訴案件"
                      tone="yellow"
                      onClick={() => updateStatus("pending")}
                      disabled={saving}
                    />
                  )}
                  <ActionBtn
                    label="標記為已解決"
                    desc="申訴已妥善處理完畢"
                    tone="teal"
                    onClick={() => updateStatus("resolved")}
                    disabled={saving}
                  />
                  <ActionBtn
                    label="駁回申訴"
                    desc="申訴不符合受理條件"
                    tone="red"
                    onClick={() => updateStatus("rejected")}
                    disabled={saving}
                  />
                  <ActionBtn
                    label="關閉案件"
                    desc="結束此案件不再追蹤"
                    tone="slate"
                    onClick={() => updateStatus("closed")}
                    disabled={saving}
                  />
                </>
              ) : (
                <div className="rounded-md bg-slate-50 px-4 py-3 text-center text-sm text-slate-500">
                  此案件已結案，無法更新狀態
                </div>
              )}
            </div>
          </div>

          {/* 案件時間軸 */}
          <div className="surface-panel rounded-lg overflow-hidden">
            <div className="border-b border-[var(--line)] px-5 py-4">
              <p className="text-sm font-bold text-slate-500">時間紀錄</p>
              <h2 className="mt-1 text-xl font-black text-[var(--navy-900)]">案件時間軸</h2>
            </div>
            <div className="p-5">
              <ol className="relative border-l border-slate-200 pl-5 space-y-4 text-sm">
                <TimelineItem
                  label="案件建立"
                  time={appeal.created_at}
                  color="bg-[var(--teal-400)]"
                />
                {appeal.updated_at && appeal.updated_at !== appeal.created_at && (
                  <TimelineItem
                    label="最後更新"
                    time={appeal.updated_at}
                    color="bg-[var(--navy-400)]"
                  />
                )}
                {isClosed && (
                  <TimelineItem
                    label={`案件${statusMeta.label}`}
                    time={appeal.closed_at ?? appeal.updated_at}
                    color="bg-slate-400"
                  />
                )}
              </ol>
            </div>
          </div>

          {/* 快速導覽 */}
          <div className="surface-panel rounded-lg p-5 space-y-2">
            <p className="text-sm font-bold text-slate-500">快速導覽</p>
            <Link
              href="/committee/appeals"
              className="flex items-center gap-2 rounded-md border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-[var(--surface-muted)]"
            >
              ← 返回申訴列表
            </Link>
            <Link
              href="/committee/appeals/new"
              className="flex items-center gap-2 rounded-md border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-[var(--surface-muted)]"
            >
              + 建立新案件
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
    yellow: "border-yellow-300 text-yellow-700 hover:bg-yellow-50",
    red:   "border-red-200 text-red-500 hover:bg-red-50",
    slate: "border-slate-200 text-slate-500 hover:bg-slate-50",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-md border px-4 py-3 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[tone] ?? styles.slate}`}
    >
      <p className="text-sm font-bold">{label}</p>
      <p className="mt-0.5 text-xs opacity-70">{desc}</p>
    </button>
  );
}

function TimelineItem({ label, time, color }) {
  return (
    <li className="relative">
      <span className={`absolute -left-[1.375rem] top-1 flex h-3 w-3 rounded-full ${color}`} />
      <p className="font-semibold text-[var(--navy-900)]">{label}</p>
      <p className="text-xs text-slate-400">
        {time ? new Date(time).toLocaleString("zh-TW") : "-"}
      </p>
    </li>
  );
}