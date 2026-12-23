"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SiteVersion } from "@/components/SiteVersion";
import { NEWS } from "@/lib/news";

export function Hero({ onEnterLobby }: { onEnterLobby: () => void }) {
  return (
    <div className="hero-gradient relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-12 text-center text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(closest-side, #0b6b66, transparent)" }}
      />
      <div className="relative mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-[0.2em] text-white/70 uppercase">
        教育 × 合作 × 創新
      </div>
      <h1 className="relative mb-5 max-w-3xl font-heading text-[clamp(2.25rem,7vw,5.5rem)] font-black leading-[1.15]">
        跨校課程匯流平台
      </h1>
      <p className="relative mb-10 text-[clamp(1rem,2.5vw,1.4rem)] font-normal text-white/60">
        Connecting everyone with curriculum
      </p>
      <div className="relative flex flex-col gap-4 sm:flex-row">
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "border-white/25 bg-transparent text-white hover:bg-white/10"
          )}
        >
          學校帳號 Sign in / Sign Up
        </Link>
        <Button
          size="lg"
          className="bg-[#e8a23a] text-[#10262e] hover:bg-[#f0b45a]"
          onClick={onEnterLobby}
        >
          進入課程大廳 →
        </Button>
      </div>

      <section className="relative mt-12 w-full max-w-xl rounded-xl border border-white/15 bg-white/5 p-5 text-left">
        <h2 className="mb-3 text-sm font-semibold tracking-wide">最新消息</h2>
        <ul className="max-h-64 space-y-4 overflow-y-auto">
          {NEWS.map((news) => (
            <li key={`${news.date}-${news.title}`}>
              <p className="text-xs text-white/50">
                {news.date}
                {news.version && `　v${news.version}`}
              </p>
              <p className="mt-0.5 text-sm font-medium">{news.title}</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-white/70">
                {news.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <SiteVersion className="relative mt-6 text-white/40" />
    </div>
  );
}
