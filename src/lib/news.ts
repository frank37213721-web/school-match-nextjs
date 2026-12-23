/**
 * 首頁「最新消息」與網站版號。
 * 要發公告：在 NEWS 最上面加一筆。有改到網站功能時，同時填上新的 version。
 */
export type NewsItem = {
  date: string; // YYYY.MM.DD
  title: string;
  items: string[];
  version?: string;
};

export const NEWS: NewsItem[] = [
  {
    date: "2026.12.23",
    version: "1.2.0",
    title: "首頁與課程大廳改版",
    items: [
      "首頁與課程大廳分開，上方選單可隨時切換。",
      "課程大廳預設顯示本學期，可用「學年度／學期」查看過去的課程。",
    ],
  },
  {
    date: "2026.12.23",
    version: "1.1.0",
    title: "115 學年度第二學期更新",
    items: [
      "請各校盡早新增 115 第二學期的課程，方便他校查詢與申請。",
      "課程大廳可依學年度／學期篩選，預設顯示目前學期。",
      "新增課程時，學年度與學期會自動帶入。",
      "改善手機版畫面與網站速度，並修正閒置後可能被登出的問題。",
    ],
  },
];

export const SITE_VERSION = NEWS.find((n) => n.version)?.version ?? "1.0.0";
export const SITE_UPDATED_AT = NEWS.find((n) => n.version)?.date ?? "";
