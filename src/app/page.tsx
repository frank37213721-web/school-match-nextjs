import Link from "next/link";
import { getCurrentSchool } from "@/lib/auth";
import { TopBar } from "@/components/nav/TopBar";
import { Confluence } from "@/components/home/Confluence";
import { SiteVersion } from "@/components/SiteVersion";
import { buttonVariants } from "@/components/ui/button";
import { NEWS } from "@/lib/news";
import { cn } from "@/lib/utils";

const STEPS = [
  ["一", "查詢課程"],
  ["二", "送出申請"],
  ["三", "確認合作"],
];

export default async function HomePage() {
  const school = await getCurrentSchool();

  return (
    <>
      <TopBar active="home" />
      <main className="mx-auto w-full max-w-5xl px-6">
        <section className="flex flex-col items-center gap-5 py-14 text-center sm:py-20">
          <Confluence className="w-44 sm:w-56" />
          <h1 className="font-heading text-[clamp(2.1rem,6vw,3.5rem)] leading-tight font-black">
            跨校課程匯流平台
          </h1>
          <p className="text-lg text-muted-foreground">Connecting everyone with curriculum</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {!school && (
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-13 bg-card px-6 text-base")}
              >
                學校帳號登入 / 註冊
              </Link>
            )}
            <Link href="/lobby" className={cn(buttonVariants({ size: "lg" }), "h-13 px-7 text-base font-bold")}>
              進入課程大廳 →
            </Link>
          </div>
        </section>

        <ol className="grid gap-6 pb-14 sm:grid-cols-3 sm:gap-8">
          {STEPS.map(([n, title]) => (
            <li key={n} className="flex items-baseline gap-4 border-t-2 border-foreground pt-4">
              <span className="font-heading text-3xl font-black text-primary">{n}</span>
              <span className="text-lg font-bold">{title}</span>
            </li>
          ))}
        </ol>

        <section className="pb-10">
          <h2 className="mb-2 font-heading text-2xl font-black">最新消息</h2>
          <ul>
            {NEWS.map((news) => (
              <li key={`${news.date}-${news.title}`} className="border-b border-border py-5">
                <p className="text-sm text-muted-foreground">
                  {news.date}
                  {news.version && `　v${news.version}`}
                </p>
                <p className="mt-1 font-bold">{news.title}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.95rem] leading-relaxed text-muted-foreground">
                  {news.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
        <SiteVersion className="pb-10 text-center" />
      </main>
    </>
  );
}
