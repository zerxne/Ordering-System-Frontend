import { cookies } from "next/headers";
import { COOKIE_NAME } from "@/lib/api";
import VendorNavbar from "@/components/VendorNavbar";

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

export default async function VendorLayout({ children }) {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  const user = token ? decodeJwt(token) : null;
  // user 的結構：{ userId, email, role }

  return (
    <>
      <VendorNavbar user={user} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </>
  );
}