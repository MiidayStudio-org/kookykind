export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://kookykind.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/checkout", "/account"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
