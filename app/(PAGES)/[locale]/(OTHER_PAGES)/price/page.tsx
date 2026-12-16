import { getPublishedPrices } from "@/app/api/checkout/text";
import type { LocalePageProps } from "@/lib/i18n";
import { getPageLocale, pageMetadata } from "@/lib/seo";
import PageStructuredData from "@/components/PageStructuredData";
import PageContent from "./page-content";

export function generateMetadata(props: LocalePageProps) {
  return pageMetadata(props, "/price");
}

export default async function Page(props: LocalePageProps) {
  const locale = await getPageLocale(props);
  const prices = await getPublishedPrices();
  return <>
    <PageStructuredData locale={locale} route="/price" prices={prices} />
    <PageContent prices={prices} />
  </>;
}
