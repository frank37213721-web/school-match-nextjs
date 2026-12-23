import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Server Action 預設只收 1MB；課程規劃表上限是 2MB（src/lib/blob.ts），
    // 多留空間給表單其他欄位。
    serverActions: { bodySizeLimit: "3mb" },
  },
};

export default nextConfig;
