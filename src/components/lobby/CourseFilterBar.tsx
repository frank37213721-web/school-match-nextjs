"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const COURSE_TYPES = ["部定必修", "加深加廣選修", "校訂必修", "多元選修", "彈性課程"] as const;
export const DAYS = ["週一", "週二", "週三", "週四", "週五", "週六"] as const;

function formatTerm(key: string) {
  if (key === "all") return "全部學期";
  const [year, semester] = key.split("|");
  return `${year} ${semester}`;
}

export function CourseFilterBar({
  search,
  onSearchChange,
  selectedTypes,
  onToggleType,
  term,
  termOptions,
  onTermChange,
  day,
  onDayChange,
}: {
  term: string;
  termOptions: string[];
  onTermChange: (v: string) => void;
  search: string;
  onSearchChange: (v: string) => void;
  selectedTypes: Set<string>;
  onToggleType: (type: string) => void;
  day: string;
  onDayChange: (v: string) => void;
}) {
  // 手機上先收起「時間」和「種類」，讓課程早點出現。
  const [open, setOpen] = useState(false);
  const activeCount = (day !== "全部時間" ? 1 : 0) + (selectedTypes.size > 0 ? 1 : 0);

  return (
    <div className="mb-6 flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">
            搜尋課程
          </label>
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="課程名稱或關鍵字"
          />
        </div>
        <div>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">
            學年度／學期
          </label>
          <Select value={term} onValueChange={(v) => onTermChange(v ?? "all")}>
            <SelectTrigger className="w-full">
              <SelectValue>{(v: string) => formatTerm(v)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {termOptions.map((key) => (
                <SelectItem key={key} value={key}>
                  {formatTerm(key)}
                </SelectItem>
              ))}
              <SelectItem value="all">{formatTerm("all")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end md:hidden">
          <Button variant="outline" className="h-8 w-full" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <SlidersHorizontal className="size-4" />
            篩選{activeCount > 0 && `（${activeCount}）`}
          </Button>
        </div>
        <div className={open ? "" : "hidden md:block"}>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">
            開課時間
          </label>
          <Select value={day} onValueChange={(v) => onDayChange(v ?? "全部時間")}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="全部時間">全部時間</SelectItem>
              {DAYS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className={`col-span-2 md:col-span-3 ${open ? "" : "hidden md:block"}`}>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">
            課程種類
          </label>
          <div className="flex flex-wrap gap-2">
            {COURSE_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => onToggleType(type)}
                className={`badge-course-${type} cursor-pointer rounded-sm px-2.5 py-1 text-xs font-semibold transition-opacity ${
                  selectedTypes.size === 0 || selectedTypes.has(type) ? "opacity-100" : "opacity-30"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
