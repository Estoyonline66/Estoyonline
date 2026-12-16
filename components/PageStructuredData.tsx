import type { PriceProps } from "@/lib/display-prices";
import type { Locale } from "@/lib/i18n";
import { pageStructuredData, type PublicRoute } from "@/lib/seo";

export default function PageStructuredData({ locale, route, prices }: { locale: Locale; route: PublicRoute; prices?: PriceProps["prices"] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(pageStructuredData(locale, route, prices)).replace(/</g, "\\u003c"),
  }} />;
}
