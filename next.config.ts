import type { NextConfig } from "next";

const pages = process.env.PROJECT_PAGES === "1";
const basePath = pages ? "/aegis-command" : "";

const nextConfig: NextConfig = {
  ...(pages ? { output: "export", basePath, trailingSlash: true } : {}),
};

export default nextConfig;
