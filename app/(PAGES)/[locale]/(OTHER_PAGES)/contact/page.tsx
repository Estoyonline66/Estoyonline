import Link from "next/link";
import type { LocalePageProps } from "@/lib/i18n";
import { getPageLocale, pageMetadata } from "@/lib/seo";
import PageStructuredData from "@/components/PageStructuredData";
import PageContent from "./page-content";

export function generateMetadata(props: LocalePageProps) {
  return pageMetadata(props, "/contact");
}

export default async function Page(props: LocalePageProps) {
  const locale = await getPageLocale(props);
  return <>
    <PageStructuredData locale={locale} route="/contact" />
    <PageContent />
    <section className="mx-auto max-w-2xl px-5 py-12 space-y-4">
      {locale === "tr" ? <>
        <h2 className="text-2xl font-bold">Size uygun İspanyolca grubunu nasıl seçelim?</h2>
        <p>WhatsApp’tan yazarken daha önce ne kadar İspanyolca çalıştığınızı, yaşadığınız ülkeyi ve derse katılabileceğiniz saatleri belirtin. Seviyenizi bilmiyorsanız en son hangi konuları öğrendiğinizi anlatabilirsiniz.</p>
        <p>İlk kez başlıyorsanız <Link className="underline" href="/tr/courses">A1.1 ders programlarına</Link> göz atın. Kayıt öncesinde <Link className="underline" href="/tr/price">grup ve özel ders ücretlerini</Link> karşılaştırabilirsiniz.</p>
      </> : <>
        <h2 className="text-2xl font-bold">How can we help you choose a Spanish class?</h2>
        <p>When you message us on WhatsApp, include your time zone, the days you can attend and how much Spanish you’ve studied. If you’re unsure of your level, tell us what you can already do in Spanish.</p>
        <p>Starting from scratch? Check the <Link className="underline" href="/en/courses">A1.1 class schedule</Link> and compare <Link className="underline" href="/en/price">group and private lesson fees</Link> before you enrol.</p>
      </>}
    </section>
  </>;
}
