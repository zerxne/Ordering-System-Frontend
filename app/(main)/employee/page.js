import { cookies } from "next/headers";
import MenuCard from "@/components/MenuCard";
import { COOKIE_NAME, ENDPOINTS, SERVICES, apiFetch, jsonOrEmpty, serviceUrl } from "@/lib/api";
import { MOCK_MENUS } from "@/lib/mockData";

async function getMenus() {
  if (!SERVICES.vendor) return MOCK_MENUS;

  const token = (await cookies()).get(COOKIE_NAME)?.value;

  try {
    const res = await apiFetch(serviceUrl(SERVICES.vendor, ENDPOINTS.menus), { token });
    if (!res.ok) return MOCK_MENUS;
    const data = await jsonOrEmpty(res);
    return Array.isArray(data) ? data : data.menus || data.items || MOCK_MENUS;
  } catch {
    return MOCK_MENUS;
  }
}

function filterMenus(menus, query, category) {
  const keyword = query.trim().toLowerCase();

  return menus.filter((menu) => {
    const matchesKeyword =
      !keyword ||
      [menu.name, menu.vendor_name, menu.vendorName, menu.category, ...(menu.tags || [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(keyword);

    const matchesCategory = category === "all" || menu.category === category;
    return matchesKeyword && matchesCategory;
  });
}

function fallbackRecommendation(menus) {
  const available = menus.filter((menu) => Number(menu.daily_limit ?? menu.remaining ?? 0) > 0);
  const picked =
    [...available].sort((a, b) => Number(b.ai_score ?? 0) - Number(a.ai_score ?? 0))[0] ||
    menus[0] ||
    null;

  return {
    menu: picked,
    reason: picked
      ? "依今日剩餘供應量、價格與健康取向排序，這份餐點適合作為今天午餐。"
      : "目前沒有可推薦餐點，請調整搜尋條件。",
  };
}

function normalizeRecommendation(data, menus) {
  const fallback = fallbackRecommendation(menus);
  const candidate =
    data?.menu ||
    data?.cache?.menu ||
    data?.recommendation?.menu ||
    data?.recommendation ||
    data?.item ||
    null;

  const matched =
    candidate?.id || candidate?.menu_id
      ? menus.find((menu) => String(menu.id) === String(candidate.id || candidate.menu_id)) ||
        candidate
      : fallback.menu;

  return {
    menu: matched || fallback.menu,
    reason:
      data?.reason ||
      data?.cache?.reason ||
      data?.recommendation?.reason ||
      data?.message ||
      fallback.reason,
  };
}

async function getRecommendation(menus) {
  if (!menus.length || !SERVICES.recommendation) return fallbackRecommendation(menus);

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const userId = cookieStore.get("userId")?.value;

  if (userId) {
    const path = ENDPOINTS.recommendationCacheForUser.replace(":id", encodeURIComponent(userId));

    try {
      const res = await apiFetch(serviceUrl(SERVICES.recommendation, path), { token });
      if (res.ok) return normalizeRecommendation(await jsonOrEmpty(res), menus);
    } catch {
      // Fall through to rebuilding the cache.
    }
  }

  try {
    const res = await apiFetch(serviceUrl(SERVICES.recommendation, ENDPOINTS.recommendationCache), {
      token,
      method: "POST",
      body: {
        userId,
        user_id: userId,
        scenario: "employee_lunch",
        menus,
      },
    });

    if (!res.ok) return fallbackRecommendation(menus);
    return normalizeRecommendation(await jsonOrEmpty(res), menus);
  } catch {
    return fallbackRecommendation(menus);
  }
}

export default async function EmployeeHomePage({ searchParams }) {
  const params = await searchParams;
  const query = params?.q || "";
  const category = params?.category || "all";
  const menus = await getMenus();
  const categories = ["all", ...new Set(menus.map((menu) => menu.category).filter(Boolean))];
  const filteredMenus = filterMenus(menus, query, category);
  const recommendation = await getRecommendation(filteredMenus);
  const availableCount = filteredMenus.filter((menu) => Number(menu.daily_limit ?? 0) > 0).length;

  return (
    <div className="w-full space-y-6">
      <section className="surface-panel grid gap-5 rounded-lg px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] lg:px-7">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--teal-600)]">
            Employee Lunch
          </p>
          <h1 className="mt-2 text-3xl font-black text-[var(--navy-900)]">今日菜單</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            完成訂餐後可由通知服務追蹤領餐提醒，異常狀況則可送出申訴案件。
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Metric label="搜尋結果" value={filteredMenus.length} tone="navy" />
          <Metric label="可訂購" value={availableCount} tone="teal" />
          <Metric label="截止" value="10:30" tone="amber" />
        </div>
      </section>

      <form className="surface-panel grid w-full gap-3 rounded-lg p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_240px_auto]">
        <input
          name="q"
          defaultValue={query}
          placeholder="搜尋餐點、商家、標籤"
          className="min-h-11 w-full rounded-md border border-[var(--line)] bg-white px-4 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
        />
        <select
          name="category"
          defaultValue={category}
          className="min-h-11 w-full rounded-md border border-[var(--line)] bg-white px-4 text-sm outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item === "all" ? "全部分類" : item}
            </option>
          ))}
        </select>
        <button className="min-h-11 rounded-md bg-[var(--navy-600)] px-6 text-sm font-bold text-white transition hover:bg-[var(--navy-800)]">
          查詢
        </button>
      </form>

      {recommendation.menu && (
        <section className="grid gap-4 rounded-lg border border-[var(--teal-200)] bg-[var(--teal-50)] p-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-sm font-bold text-[var(--teal-600)]">AI 餐點推薦</p>
            <h2 className="mt-1 text-2xl font-black text-[var(--navy-900)]">
              {recommendation.menu.name}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-700">{recommendation.reason}</p>
          </div>
          <div className="text-left lg:text-right">
            <p className="text-sm font-semibold text-slate-500">
              {recommendation.menu.vendor_name || recommendation.menu.vendorName}
            </p>
            <p className="mt-1 text-3xl font-black text-[var(--navy-600)]">
              ${recommendation.menu.price}
            </p>
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-black text-[var(--navy-900)]">可訂購餐點</h2>
            <p className="text-sm text-slate-500">之後接上商家菜單服務即可改為即時供應。</p>
          </div>
        </div>

        {filteredMenus.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filteredMenus.map((menu) => (
              <MenuCard key={menu.id} menu={menu} />
            ))}
          </div>
        ) : (
          <div className="surface-panel rounded-lg p-8 text-center text-sm text-slate-500">
            找不到符合條件的餐點。
          </div>
        )}
      </section>
    </div>
  );
}

function Metric({ label, value, tone }) {
  const className =
    tone === "teal"
      ? "border-[var(--teal-400)] bg-[var(--teal-50)]"
      : tone === "amber"
        ? "border-[var(--warning-fg)] bg-[var(--warning-bg)]"
        : "border-[var(--navy-600)] bg-[var(--navy-50)]";

  return (
    <div className={`rounded-md border-l-4 px-4 py-3 ${className}`}>
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-black text-[var(--navy-900)]">{value}</p>
    </div>
  );
}
