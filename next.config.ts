import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  //sub-folder of the site, for example BASE_PATH=/kasa when it is online at nx-lab.com/kasa
  basePath: process.env.BASE_PATH,
  //written into the build: SITE_URL = public address without the sub-folder, for example
  //SITE_URL=https://nx-lab.com; BASE_PATH for the code (basePath above is also read at start)
  env: { SITE_URL: process.env.SITE_URL ?? "http://localhost:3000", BASE_PATH: process.env.BASE_PATH ?? "" },
  //next dev would write an AGENTS.md file for AI tools in the project
  agentRules: false,
  experimental: {
    serverActions: {
      //for the photos of the add property form; the other pages stop at 1 MB: see proxy.ts
      bodySizeLimit: "60mb",
    },
    //Next keeps a copy of each POST body that goes through proxy.ts, cut at this size: at most
    //1 MB in memory per request
    proxyClientMaxBodySize: "1mb",
    //the image resizer (/_next/image) refuses images over 40 million pixels (Next allows 268
    //million): a small file with huge sizes would cost a lot of memory and time
    imgOptMaxInputPixels: 40_000_000,
  },
  //no page can be shown inside a frame of another site (clickjacking)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
    ];
  },
  images: {
    //property photos come from the OpenClassrooms S3 bucket (URLs given by the API)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "s3-eu-west-1.amazonaws.com",
        pathname: "/course.oc-static.com/projects/front-end-kasa-project/**",
      },
    ],
  },
};

export default nextConfig;
