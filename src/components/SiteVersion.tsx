import { SITE_UPDATED_AT, SITE_VERSION } from "@/lib/news";
import { cn } from "@/lib/utils";

export function SiteVersion({ className }: { className?: string }) {
  return (
    <p className={cn("text-xs text-muted-foreground", className)}>
      版本 v{SITE_VERSION}・{SITE_UPDATED_AT} 更新
    </p>
  );
}
