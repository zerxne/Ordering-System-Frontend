"use client";
// committee/users/new/page.js - 新增系統使用者
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NewUserPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [notice,  setNotice]  = useState("");
  const [error,   setError]   = useState("");

  const [form, setForm] = useState({
    email:    "",
    name:     "",
    role:     "employee",
    password: "",
    confirm:  "",
    dept:     "",
    phone:    "",
  });

  function updateField(f, v) {
    setForm((prev) => ({ ...prev, [f]: v }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError("兩次輸入的密碼不一致");
      return;
    }
    setLoading(true); setError(""); setNotice("");
    try {
      const res = await fetch("/api/iam/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email:    form.email,
          name:     form.name   || undefined,
          role:     form.role,
          password: form.password,
          dept:     form.dept   || undefined,
          phone:    form.phone  || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "建立失敗");
      setNotice(`使用者已建立，ID：${data.id || "–"}`);
      setTimeout(() => router.push("/committee/users"), 1500);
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
          <Link href="/committee/users" className="hover:text-[var(--teal-600)]">系統使用者</Link>
          <span>/</span>
          <span className="font-semibold text-[var(--navy-900)]">新增使用者</span>
        </div>
        <h1 className="mt-3 text-3xl font-black text-[var(--navy-900)]">新增使用者</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          建立新的員工、管理員或商家帳號，帳號建立後可由使用者自行修改密碼。
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">

        {/* 角色說明 */}
        <div className="space-y-4">
          <div className="rounded-lg bg-[var(--navy-900)] p-5 text-white">
            <p className="text-sm font-bold text-[var(--teal-200)]">角色權限說明</p>
            <div className="mt-4 space-y-4 text-sm">
              {[
                { role: "admin",    label: "管理員", desc: "可存取福委會工作台，管理案件與帳務" },
                { role: "employee", label: "員工",   desc: "可查看個人訂單、提交申訴" },
                { role: "vendor",   label: "商家",   desc: "可管理菜單與訂單出餐" },
              ].map(({ role, label, desc }) => (
                <div
                  key={role}
                  onClick={() => updateField("role", role)}
                  className={`cursor-pointer rounded-md border p-3 transition ${
                    form.role === role
                      ? "border-[var(--teal-400)] bg-[var(--teal-600)]/20"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <p className="font-bold text-white">{label}</p>
                  <p className="mt-0.5 text-xs text-white/60">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 表單 */}
        <form onSubmit={handleSubmit} className="surface-panel rounded-lg p-6 space-y-5">

          {notice && <div className="rounded-md bg-[var(--success-bg,#f0fdf4)] px-4 py-3 text-sm font-medium text-[var(--success-fg,#166534)]">✅ {notice}</div>}
          {error   && <div className="rounded-md bg-[var(--error-bg,#fef2f2)] px-4 py-3 text-sm font-medium text-[var(--error-fg,#991b1b)]">❌ {error}</div>}

          {/* Email / 姓名 */}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">
                Email <span className="text-red-500">*</span>
              </span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="user@company.com"
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">姓名（選填）</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="王小明"
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              />
            </label>
          </div>

          {/* 角色 / 部門 */}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">角色</span>
              <select
                value={form.role}
                onChange={(e) => updateField("role", e.target.value)}
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              >
                <option value="employee">員工</option>
                <option value="admin">管理員</option>
                <option value="vendor">商家</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">部門（選填）</span>
              <input
                type="text"
                value={form.dept}
                onChange={(e) => updateField("dept", e.target.value)}
                placeholder="研發部"
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              />
            </label>
          </div>

          {/* 電話 */}
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">電話（選填）</span>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="0912-345-678"
              className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
            />
          </label>

          {/* 密碼 */}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">
                初始密碼 <span className="text-red-500">*</span>
              </span>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                placeholder="至少 8 個字元"
                className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">
                確認密碼 <span className="text-red-500">*</span>
              </span>
              <input
                type="password"
                required
                value={form.confirm}
                onChange={(e) => updateField("confirm", e.target.value)}
                placeholder="再次輸入密碼"
                className={`w-full rounded-md border bg-white px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-[var(--teal-200)]/50 ${
                  form.confirm && form.confirm !== form.password
                    ? "border-red-300 focus:border-red-400"
                    : "border-[var(--line)] focus:border-[var(--teal-400)]"
                }`}
              />
              {form.confirm && form.confirm !== form.password && (
                <p className="mt-1 text-xs text-red-500">密碼不一致</p>
              )}
            </label>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="min-h-11 flex-1 rounded-md bg-[var(--navy-600)] px-6 text-sm font-bold text-white transition hover:bg-[var(--navy-800)] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {loading ? "建立中..." : "建立帳號"}
            </button>
            <Link
              href="/committee/users"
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