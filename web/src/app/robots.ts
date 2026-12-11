import type { MetadataRoute } from "next";
import { routes } from "@/lib/routes";
import { SITE_URL } from "@/lib/siteUrl";
import { ADMIN_HOST } from "@/lib/adminHost";

const siteUrl = SITE_URL;

// Shop and information pages are public; personal, checkout and order pages are not.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        routes.cart,
        routes.checkout,
        "/order-placed/",
        "/orders/",
        routes.account,
        routes.findOrder,
        routes.signIn(),
        routes.signUp(),
        routes.forgotPassword,
        routes.resetPassword,
        routes.checkEmail,
        routes.passwordChanged,
        routes.linkExpired,
        routes.accountCreated,
        routes.sessionExpired,
        routes.maintenance,
        // Only where the portal is at /admin (local, previews): naming it on
        // the live site would point crawlers and visitors to it
        ...(ADMIN_HOST ? [] : ["/admin"]),
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
