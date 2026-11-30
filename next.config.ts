import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 90 is used by the hero particle image, which needs to stay sharp.
    qualities: [75, 90],
  },
};

export default nextConfig;
