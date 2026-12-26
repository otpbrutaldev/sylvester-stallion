/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [],
  },
  async redirects() {
    return [
      { source: "/login", destination: "/admin", permanent: false },
      { source: "/signin", destination: "/admin", permanent: false },
      { source: "/desk", destination: "/admin", permanent: false },
      { source: "/dashboard", destination: "/admin", permanent: false },
      { source: "/admin/login", destination: "/admin", permanent: false },
      { source: "/admin/signin", destination: "/admin", permanent: false },
      { source: "/admin-login", destination: "/admin", permanent: false },
      { source: "/administrator", destination: "/admin", permanent: false },
    ];
  },
};

export default nextConfig;
