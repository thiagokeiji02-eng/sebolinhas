import type { NextConfig } from "next";

// Recursos do aparelho que o site não usa. Se um dia usar (a câmera para ler o código de barras,
// por exemplo), tire da lista.
const RECURSOS_DESLIGADOS = [
  "camera",
  "microphone",
  "geolocation",
  "display-capture",
  "accelerometer",
  "gyroscope",
  "magnetometer",
  "bluetooth",
  "usb",
  "serial",
  "hid",
  "midi",
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: RECURSOS_DESLIGADOS.map((r) => `${r}=()`).join(", ") },
        ],
      },
      {
        // As imagens otimizadas ficam de fora: já saem com a CSP delas (images, logo abaixo).
        source: "/((?!_next/image).*)",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }],
      },
    ];
  },
  images: {
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    localPatterns: [
      { pathname: "/api/capa" },
      { pathname: "/livros/**" },
      { pathname: "/marca/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
