"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const navSets = {
  employee: [
    { href: "/employee", label: "今日菜單" },
    { href: "/orders", label: "歷史訂單" },
    { href: "/notifications", label: "通知" },
    { href: "/appeal", label: "申訴" },
  ],
  vendor: [{ href: "/vendor", label: "商家工作台" }],
  committee: [{ href: "/committee", label: "福委會工作台" }],
};

function currentPortal(pathname) {
  if (pathname.startsWith("/vendor")) return "vendor";
  if (pathname.startsWith("/committee")) return "committee";
  return "employee";
}

export default function Navbar({ user }) {
  console.log("Navbar received user:", user);
  const pathname = usePathname();
  const router = useRouter();
  const portal = currentPortal(pathname);
  const navItems = navSets[portal];

  // email 取 @ 前段作為顯示名稱
  const displayName = user?.email?.split("@")[0] ?? "";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--navy-800)]/20 bg-[var(--navy-900)] text-white shadow-sm">
      <div className="flex min-h-16 w-full flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">

        {/* 左側 LOGO */}
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-xs font-black tracking-tight text-[var(--navy-800)]">
              TSMC
            </span>
            <span>
              <span className="block text-base font-bold leading-tight">企業訂餐平台</span>
              <span className="block text-xs font-medium text-[var(--teal-200)]">
                {portal === "vendor" ? "商家端" : portal === "committee" ? "福委會端" : "員工端"}
              </span>
            </span>
          </Link>

          {/* 手機版：顯示名稱 + 登出 */}
          <div className="flex items-center gap-3 lg:hidden">
            {user && (
              <span className="text-sm font-medium text-[var(--teal-200)]">
                {displayName}
              </span>
            )}
            <button
              onClick={logout}
              className="rounded-md border border-white/20 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              登出
            </button>
          </div>
        </div>

        {/* 右側選單 */}
        <div className="flex items-center justify-between gap-4">
          <nav className="flex flex-wrap items-center gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/employee"
                  ? pathname === "/employee"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                    active
                      ? "bg-[var(--teal-400)] text-white"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/"
              className="rounded-md px-3 py-2 text-sm font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              入口
            </Link>
          </nav>

          {/* 電腦版：顯示名稱 + 登出 */}
          <div className="hidden items-center gap-4 lg:flex">
            {user && (
              <span className="text-sm font-medium text-white/90">
                Hi, {displayName}
              </span>
            )}
            <button
              onClick={logout}
              className="rounded-md border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 lg:inline-flex"
            >
              登出
            </button>
          </div>
        </div>

      </div>
    </header>
  );
}