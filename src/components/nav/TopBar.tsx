import Link from "next/link";
import { BookOpen, LayoutDashboard, LogOut } from "lucide-react";
import { getCurrentSchool } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import { AboutButtons } from "@/components/lobby/AboutButtons";

export async function TopBar({ active }: { active?: "home" | "lobby" }) {
  const school = await getCurrentSchool();

  return (
    <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-card/90 px-4 py-3 sm:px-6 sm:py-3.5 backdrop-blur-sm">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link
          href="/"
          className="flex items-center gap-2 font-heading text-base font-black whitespace-nowrap text-foreground"
        >
          <BookOpen className="size-4 text-primary" />
          跨校課程匯流平台
        </Link>
        <div className="flex gap-4 text-sm">
          {(
            [
              ["home", "/", "首頁"],
              ["lobby", "/lobby", "課程大廳"],
            ] as const
          ).map(([key, href, label]) => (
            <Link
              key={key}
              href={href}
              aria-current={active === key ? "page" : undefined}
              className={`border-b-2 py-1.5 whitespace-nowrap ${
                active === key
                  ? "border-primary font-bold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
        <AboutButtons />
      </div>
      <nav className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm whitespace-nowrap">
        {school ? (
          <>
            <span className="text-muted-foreground">{school.name}</span>
            <Link
              href={school.role === "SiteAdmin" ? "/admin" : "/dashboard/courses"}
              className="flex items-center gap-1.5 font-medium text-primary hover:text-[var(--primary-hover)]"
            >
              {school.role === "SiteAdmin" && <LayoutDashboard className="size-4" />}
              {school.role === "SiteAdmin" ? "系統管理" : "管理中心"}
            </Link>
            <form action="/logout" method="post">
              <button
                type="submit"
                className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <LogOut className="size-4" />
                登出
              </button>
            </form>
          </>
        ) : (
          <Link href="/login" className={buttonVariants({ size: "sm" })}>
            學校帳號登入 / 註冊
          </Link>
        )}
      </nav>
    </header>
  );
}
