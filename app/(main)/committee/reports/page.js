"use client";

import { useState } from "react";

// ── 模擬報表數據 (可替換為 API 串接) ──
// 💡 修正點：將顏色直接改為安全的原生 hex 色碼或確切的 CSS 變數，確保 inline style 能完美讀取
const MOCK_REPORT_DATA = {
  month: "2026-05",
  metrics: {
    totalAppeals: 42,
    resolvedAppeals: 36,
    totalIncidentsAmount: 12500,
    recoveredAmount: 10500,
    activeUsers: 328,
    totalSubsidy: 492000,
  },
  appealReasons: [
    { label: "餐點內容不符", count: 18, color: "var(--teal-500, #14b8a6)" },
    { label: "送達延遲", count: 12, color: "#f59e0b" },  // bg-amber-500
    { label: "薪資扣款問題", count: 7, color: "#3b82f6" },  // bg-blue-500
    { label: "取消訂單問題", count: 3, color: "#f43f5e" },  // bg-rose-500
    { label: "其他", count: 2, color: "#94a3b8" },  // bg-slate-400
  ],
  departmentUsage: [
    { dept: "研發部 (R&D)", users: 120, used: 180000, quota: 180000 },
    { dept: "行銷企劃部", users: 45, used: 65000, quota: 67500 },
    { dept: "業務部", users: 80, used: 110000, quota: 120000 },
    { dept: "人資與行政", users: 20, used: 28000, quota: 30000 },
  ],
};

export default function CommitteeReportsPage() {
  const [selectedMonth, setSelectedMonth] = useState("2026-05");
  const [isExporting, setIsExporting] = useState(false);

  const data = MOCK_REPORT_DATA; 
  const resolveRate = Math.round((data.metrics.resolvedAppeals / data.metrics.totalAppeals) * 100);
  const recoveryRate = Math.round((data.metrics.recoveredAmount / data.metrics.totalIncidentsAmount) * 100);

  // 💡 修正點 2：實作真實 CSV 下載功能，並加上 \uFEFF 確保 Windows Excel 開啟不亂碼
  const handleExport = () => {
    setIsExporting(true);
    
    try {
      // 建立 CSV 字串
      let csvContent = "\uFEFF"; // UTF-8 BOM 標頭，防止 Excel 中文亂碼
      csvContent += `福委會月度報表,數據月份：${selectedMonth}\n\n`;
      
      // 1. 核心指標
      csvContent += "核心指標,數值,單位,當月進度/備註\n";
      csvContent += `申訴案件總數,${data.metrics.totalAppeals},件,解決率 ${resolveRate}%\n`;
      csvContent += `帳務異常總額,${data.metrics.totalIncidentsAmount},元,已追回 $${data.metrics.recoveredAmount}\n`;
      csvContent += `餐費補助總支出,${data.metrics.totalSubsidy},元,本月核銷總額\n`;
      csvContent += `系統活躍人數,${data.metrics.activeUsers},人,月不重複登入\n\n`;
      
      // 2. 申訴原因
      csvContent += "申訴原因佔比,案件數,百分比\n";
      data.appealReasons.forEach((item) => {
        const pct = Math.round((item.count / data.metrics.totalAppeals) * 100);
        csvContent += `${item.label},${item.count},${pct}%\n`;
      });
      csvContent += "\n";
      
      // 3. 部門明细
      csvContent += "部門名稱,編制人數,本月總額度,已核銷金額,預算達成率\n";
      data.departmentUsage.forEach((dept) => {
        const rate = Math.round((dept.used / dept.quota) * 100);
        csvContent += `${dept.dept},${dept.users},${dept.quota},${dept.used},${rate}%\n`;
      });

      // 建立 Blob 節點並觸發瀏覽器下載
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `福委會月度報表_${selectedMonth}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("匯出失敗:", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full space-y-6 pb-12">
      
      {/* ── 頁面標題與操作列 ── */}
      <section className="flex flex-col justify-between gap-4 rounded-lg bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:px-6 lg:px-8 border border-[var(--line)]">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--teal-600)]">Monthly Reports</p>
          <h1 className="mt-1 text-2xl font-black text-[var(--navy-900)]">月度報表與數據分析</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-md border border-[var(--line)] bg-slate-50 px-3 py-2 text-sm font-bold text-slate-700 outline-none transition focus:border-[var(--teal-400)] focus:ring-2 focus:ring-[var(--teal-200)]/50"
          >
            <option value="2026-05">2026 年 5 月</option>
            <option value="2026-04">2026 年 4 月</option>
            <option value="2026-03">2026 年 3 月</option>
          </select>
          
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="flex h-[38px] items-center gap-2 rounded-md bg-[var(--navy-900)] px-4 text-sm font-bold text-white transition hover:bg-[var(--navy-800)] disabled:opacity-70"
          >
            {isExporting ? "匯出中..." : (
              <>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                匯出報表
              </>
            )}
          </button>
        </div>
      </section>

      {/* ── KPI 核心指標卡片 ── */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* 💡 修正點 1：傳入確切的變數或色碼，確保進度條顯色 */}
        <KpiCard 
          title="申訴案件總數" 
          value={data.metrics.totalAppeals} 
          unit="件" 
          subText={`解決率 ${resolveRate}%`} 
          progress={resolveRate} 
          color="var(--teal-500, #14b8a6)" 
        />
        <KpiCard 
          title="帳務異常總額" 
          value={data.metrics.totalIncidentsAmount.toLocaleString()} 
          unit="元" 
          subText={`已追回 $${data.metrics.recoveredAmount.toLocaleString()}`} 
          progress={recoveryRate} 
          color="#f59e0b" 
        />
        <KpiCard 
          title="餐費補助總支出" 
          value={data.metrics.totalSubsidy.toLocaleString()} 
          unit="元" 
          subText="本月總核銷金額" 
          progress={100} 
          color="var(--navy-600, #1e293b)" 
        />
        <KpiCard 
          title="系統活躍人數" 
          value={data.metrics.activeUsers} 
          unit="人" 
          subText="本月登入並使用點餐系統" 
          progress={85} 
          color="#3b82f6" 
        />
      </section>

      {/* ── 圖表與分析區塊 ── */}
      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        
        {/* 左側：申訴類型分析 */}
        <div className="rounded-lg bg-white p-6 shadow-sm border border-[var(--line)]">
          <h2 className="text-lg font-black text-[var(--navy-900)]">申訴類型佔比分析</h2>
          <p className="mt-1 text-sm text-slate-500">本月員工提出申訴的主要原因分佈</p>
          
          <div className="mt-6 space-y-5">
            {data.appealReasons.map((item, idx) => {
              const percentage = Math.round((item.count / data.metrics.totalAppeals) * 100);
              return (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-semibold text-slate-700">{item.label}</span>
                    <span className="font-bold text-slate-500">{item.count} 件 ({percentage}%)</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    {/* 💡 修正點 5：棄用 Tailwind bg- 類名組合，改用 inline style 注入 backgroundColor */}
                    <div 
                      className="h-full rounded-full transition-all duration-700 ease-in-out" 
                      style={{ width: `${percentage}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 右側：洞察與建議 */}
        <div className="rounded-lg bg-[var(--navy-900)] p-6 text-white shadow-sm">
          <h2 className="text-lg font-black text-[var(--teal-200)]">本月系統洞察與建議</h2>
          <div className="mt-6 space-y-4">
            <InsightItem 
              icon="⚠️" 
              title="餐點內容不符為大宗" 
              desc="「餐點內容不符」佔本月申訴近 43%，建議福委會向主要合作的供餐廠商提出品質改善要求。" 
            />
            <InsightItem 
              icon="💰" 
              title="帳務異常追回率良好" 
              desc="本月發生之系統扣款異常，透過客服與金流商核對，已成功追回 84% 異常款項。" 
            />
            <InsightItem 
              icon="📈" 
              title="補助使用率達標" 
              desc="各部門餐費補助使用狀況熱烈，特別是研發部門已將本月預算 100% 消耗完畢。" 
            />
          </div>
        </div>
      </section>

      {/* ── 各部門請領明細表 ── */}
      <section className="rounded-lg bg-white shadow-sm border border-[var(--line)] overflow-hidden">
        <div className="p-5 border-b border-[var(--line)] flex justify-between items-end">
          <div>
            <h2 className="text-lg font-black text-[var(--navy-900)]">各部門餐費補助請領明細</h2>
            <p className="text-sm text-slate-500 mt-1">追蹤各部門的預算消耗與實際核銷狀況</p>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">部門名稱</th>
                <th className="px-6 py-4">編制人數</th>
                <th className="px-6 py-4">本月總額度</th>
                <th className="px-6 py-4">已核銷金額</th>
                <th className="px-6 py-4">預算達成率</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.departmentUsage.map((dept, idx) => {
                const usageRate = Math.round((dept.used / dept.quota) * 100);
                return (
                  <tr key={idx} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-bold text-[var(--navy-900)]">{dept.dept}</td>
                    <td className="px-6 py-4 text-slate-600">{dept.users} 人</td>
                    <td className="px-6 py-4 text-slate-600">${dept.quota.toLocaleString()}</td>
                    <td className="px-6 py-4 font-semibold text-[var(--teal-600)]">${dept.used.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-8 font-bold text-slate-700">{usageRate}%</span>
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100 hidden sm:block">
                          {/* 💡 修正點 4：將條件顏色直接寫死成原生 hex/變數套入 style，確保進度條顯色 */}
                          <div 
                            className="h-full rounded-full transition-all" 
                            style={{ 
                              width: `${usageRate}%`, 
                              backgroundColor: usageRate >= 95 ? "#f59e0b" : "var(--teal-500, #14b8a6)" 
                            }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}

// ── 輔助 UI 元件 ──

function KpiCard({ title, value, unit, subText, progress, color }) {
  return (
    <div className="flex flex-col justify-between rounded-lg bg-white p-5 shadow-sm border border-[var(--line)]">
      <p className="text-sm font-bold text-slate-500">{title}</p>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-3xl font-black text-[var(--navy-900)]">{value}</span>
        <span className="text-sm font-bold text-slate-400">{unit}</span>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
        <span>{subText}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        {/* 💡 修正點 1 & 4：改用 Style 注入寬度與顏色，穩定度 100% */}
        <div className="h-full rounded-full" style={{ width: `${progress}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function InsightItem({ icon, title, desc }) {
  return (
    <div className="flex gap-4 rounded-md bg-white/5 p-4 border border-white/10">
      <span className="text-2xl">{icon}</span>
      <div>
        <h3 className="font-bold text-white">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-white/70">{desc}</p>
      </div>
    </div>
  );
}