import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/neon-auth";

const SESSION_TOKEN = "__Secure-neon-auth.session_token";
const SESSION_DATA = "__Secure-neon-auth.local.session_data";

/**
 * 登入快取（session_data，5 分鐘）過期後，在頁面開始產生之前先換新。
 * 頁面產生途中不能寫 cookie，否則使用者會被當成未登入而跳回登入頁。
 * 這裡只換新快取，不做任何導向；權限檢查仍由各頁面的 requireUser 負責。
 */
export async function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_TOKEN) || request.cookies.has(SESSION_DATA)) {
    return NextResponse.next();
  }

  let setCookies: string[] = [];
  try {
    const refreshed = await auth
      .handler()
      .GET(new Request(new URL("/api/auth/get-session", request.url), { headers: request.headers }), {
        params: Promise.resolve({ path: ["get-session"] }),
      });
    setCookies = refreshed.headers.getSetCookie();
  } catch (err) {
    console.error("[proxy] failed to refresh session:", err);
  }

  // 讓同一個請求裡的頁面就讀到新的 cookie，再把它寫回瀏覽器。
  for (const header of setCookies) {
    const pair = header.split(";")[0];
    const eq = pair.indexOf("=");
    const name = pair.slice(0, eq);
    const value = decodeURIComponent(pair.slice(eq + 1));
    if (value) request.cookies.set(name, value);
  }
  const response = NextResponse.next({ request: { headers: request.headers } });
  for (const header of setCookies) response.headers.append("Set-Cookie", header);
  return response;
}

export const config = {
  matcher: ["/", "/lobby", "/dashboard/:path*", "/admin/:path*"],
};
