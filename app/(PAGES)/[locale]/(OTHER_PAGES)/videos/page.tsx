import Link from "next/link";
import type { LocalePageProps } from "@/lib/i18n";
import { getPageLocale, pageMetadata } from "@/lib/seo";
import PageStructuredData from "@/components/PageStructuredData";
import PageContent from "./page-content";

export function generateMetadata(props: LocalePageProps) {
  return pageMetadata(props, "/videos");
}

export default async function Page(props: LocalePageProps) {
  const locale = await getPageLocale(props);
  return <>
    <PageStructuredData locale={locale} route="/videos" />
    <PageContent />
    <div className="text-center px-5 py-10">
      <Link className="inline-block rounded-full bg-primary px-6 py-3 font-semibold hover:underline" href={"/" + locale + "/stories"}>
        {locale === "tr" ? "İspanyolca öğrenenlerin hikâyelerini izle" : "Watch Spanish learning stories"} →
      </Link>
    </div>
  </>;
}
