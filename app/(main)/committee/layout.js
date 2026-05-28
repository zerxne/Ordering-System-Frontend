// committee/layout.js - 福委會工作台的共用佈局，包含導覽列和頁面結構
import { cookies } from "next/headers";
import { COOKIE_NAME } from "@/lib/api";
import CommitteeNavbar from "@/components/CommitteeNavbar";

function decodeJwt(token) {
  try {
    const payload = token.split(".")[1];
    // Node.js 環境用 Buffer 解 base64
    const json = Buffer.from(payload, "base64url").toString("utf-8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export const metadata = {
  title: "福委會工作台",
  description: "員工申訴、帳務事件與使用者管理集中平台",
};

export default async function CommitteeLayout({ children }) {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  const user = token ? decodeJwt(token) : null;
  // user 的結構：{ userId, email, role }

  return (
    <>
      <CommitteeNavbar user={user} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </>
  );
}