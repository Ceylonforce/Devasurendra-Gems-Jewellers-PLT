import os from "os";

const localIpv4s = Object.values(os.networkInterfaces())
  .flat()
  .filter((iface) => iface && iface.family === "IPv4" && !iface.internal)
  .map((iface) => iface.address);

const hotspotRange = Array.from(
  { length: 13 },
  (_, i) => `172.20.10.${i + 2}`
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: Array.from(
    new Set(["localhost", "127.0.0.1", ...localIpv4s, ...hotspotRange])
  ),
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
