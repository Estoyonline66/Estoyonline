import Link from "next/link";
import PageStructuredData from "@/components/PageStructuredData";
import type { LocalePageProps } from "@/lib/i18n";
import { getPageLocale, pageMetadata } from "@/lib/seo";
import { StoryAlbum } from "@/components/StoryCarousel";

export function generateMetadata(props: LocalePageProps) {
  return pageMetadata(props, "/stories");
}

export default async function Stories(props: LocalePageProps) {
  const locale = await getPageLocale(props);
  const tr = locale === "tr";
  return (
    <main className="bg-[#faf8f3] text-neutral-900">
      <PageStructuredData locale={locale} route="/stories" />
      <header className="bg-primary px-6 py-10 md:py-14 text-center">
        <p className="font-bold uppercase tracking-widest text-sm">{tr ? "Video hikâyeleri" : "Creator stories"}</p>
        <h1 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight">
          {tr ? "İspanyolca öğrenirken" : "Learning Spanish"}
        </h1>
      </header>
      <div className="py-8">
        <StoryAlbum />
        <div className="mt-10 px-5 text-center">
          <p>{tr ? "Videolar yayımlandıkları dönemin programını anlatıyor." : "These stories describe the programme at the time of recording."}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-6 font-semibold underline underline-offset-4">
            <Link href={"/" + locale + "/courses"}>{tr ? "Güncel ders programı" : "Current class schedule"}</Link>
            <Link href={"/" + locale + "/teachers"}>{tr ? "Öğretmenlerle tanışın" : "Meet the teachers"}</Link>
            <a href="https://www.instagram.com/stories/highlights/18040830251660700/" rel="noopener noreferrer" target="_blank">{tr ? "Instagram’da tüm hikâyeler" : "All stories on Instagram"} ↗</a>
          </div>
        </div>
      </div>
    </main>
  );
}
