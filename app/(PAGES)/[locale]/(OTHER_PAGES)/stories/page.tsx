import Link from "next/link";
import PageStructuredData from "@/components/PageStructuredData";
import type { LocalePageProps } from "@/lib/i18n";
import { getPageLocale, pageMetadata } from "@/lib/seo";
import stories from "@/lib/stories.json";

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
      <div className="mx-auto max-w-[1320px] px-5 py-10">
        <div className="grid items-start grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {stories.map((story, index) => {
            const { title } = story[locale];
            const media = "/stories/" + story.id;
            return (
              <article key={story.id} id={"story-" + story.id} className="scroll-mt-28 rounded-2xl bg-white border border-stone-200 p-4 shadow-sm">
                <div className="mb-3 text-sm">
                  <a className="font-bold underline underline-offset-4" href={"#story-" + story.id}>{tr ? "Bölüm" : "Part"} {index + 1}</a>
                </div>
                <video className="aspect-[9/16] w-full rounded-xl bg-black" aria-label={title} controls playsInline preload="none" poster={media + ".jpg"} src={media + ".mp4"} />
                <div className="my-4 text-sm">
                  <a className="font-semibold text-red-700 hover:underline" href={"https://www.instagram.com/" + story.author + "/"} rel="sponsored noopener noreferrer" target="_blank">@{story.author}</a>
                </div>
                <h2 className="text-2xl font-bold leading-tight tracking-tight">{title}</h2>
                <p className="mt-4 leading-relaxed">{tr ? story.translation : story.original}</p>
              </article>
            );
          })}
        </div>
        <div className="mt-10 text-center">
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
