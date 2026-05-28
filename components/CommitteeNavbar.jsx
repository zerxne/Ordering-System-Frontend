"use client";

import Link from "next/link";
import { usePathname } from "next/navigation"; 
import LogoutButton from "./LogoutButton";

export default function CommitteeNavbar({ user }) {
  const displayName = user?.email?.split("@")[0] ?? "福委會";
  const pathname = usePathname();

  const navItems = [
    { label: "申訴管理", href: "/committee/appeals" },
    { label: "帳務事件", href: "/committee/incidents" },
    { label: "用戶總覽", href: "/committee/users" },
    { label: "數據報表", href: "/committee/reports" },
    { label: "商家管理", href: "/committee/vendors" },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--navy-800)]/20 bg-[var(--navy-900)] text-white shadow-sm">
      <div className="flex min-h-20 w-full items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* LOGO 區塊 */}
        <Link href="/committee" className="flex items-center gap-3 shrink-0">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-xs font-black tracking-tight text-[var(--navy-800)]">
            TSMC
          </span>
          <span>
            <span className="block text-base font-bold leading-tight">企業訂餐平台</span>
            <span className="block text-xs font-medium text-[var(--teal-200)]">福委會端</span>
          </span>
        </Link>

        {/* 右側所有按鈕與資訊區塊 */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          
          {/* 1. 福委會工作台 (首頁) */}
          <Link
            href="/committee"
            className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
              pathname === "/committee"
                ? "bg-sky-600 text-white border-transparent"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            福委會工作台
          </Link>

          {/* 2. 五個核心功能按鈕 (點擊到的頁面會變藍色) */}
          {navItems.map((item) => {
            // ✨ 優化：只要網址開頭包含該 href（例如 /committee/vendors/applications），按鈕就會保持高亮
            const isItemActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                  isItemActive
                    ? "bg-sky-600 text-white"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* 3. 使用者名稱 */}
          {user && (
            <span className="text-sm font-medium text-white/90 ml-2 hidden lg:block">
              Hi, {displayName}
            </span>
          )}

          {/* 4. 登出按鈕 */}
          <LogoutButton />
        </div>

      </div>
    </header>
  );
}