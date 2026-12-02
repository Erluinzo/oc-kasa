import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  //sub-folder of the site, for example BASE_PATH=/kasa when it is online at nx-lab.com/kasa
  basePath: process.env.BASE_PATH,
  //public address without the sub-folder, for example SITE_URL=https://nx-lab.com (written into the build)
  env: { SITE_URL: process.env.SITE_URL ?? "http://localhost:3000" },
  experimental: {
    serverActions: {
      //the add property form sends its photos (up to 50 MB in all, see lib/images.ts) + the other fields
      bodySizeLimit: "60mb",
    },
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
