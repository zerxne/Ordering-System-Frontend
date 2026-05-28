"use client";

import Link from "next/link";
import { usePathname } from "next/navigation"; 
import LogoutButton from "./LogoutButton";

export default function VendorNavbar({ user }) {
  const displayName = user?.email?.split("@")[0] ?? "商家";
  const pathname = usePathname();

  // 四字精簡功能選單與路由對應
  const navItems = [
    { label: "訂單管理", href: "/vendor/orders" },
    { label: "菜單管理", href: "/vendor/menus" },
    { label: "帳務明細", href: "/vendor/billing" },
    { label: "系統通知", href: "/vendor/notifications" },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--navy-800)]/20 bg-[var(--navy-900)] text-white shadow-sm">
      <div className="flex min-h-20 w-full items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* LOGO 區塊 */}
        <Link href="/vendor" className="flex items-center gap-3 shrink-0">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-xs font-black tracking-tight text-[var(--navy-800)]">
            TSMC
          </span>
          <span>
            <span className="block text-base font-bold leading-tight">企業訂餐平台</span>
            <span className="block text-xs font-medium text-[var(--teal-200)]">商家端</span>
          </span>
        </Link>

        {/* 右側所有按鈕與資訊區塊 */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          
          {/* 1. 商家工作台 (首頁) */}
          <Link
            href="/vendor"
            className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
              pathname === "/vendor"
                ? "bg-sky-600 text-white border-transparent"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            商家工作台
          </Link>

          {/* 2. 四個延伸後的商家核心功能 (點擊到的頁面會變藍色) */}
          {navItems.map((item) => {
            const isItemActive = pathname === item.href;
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