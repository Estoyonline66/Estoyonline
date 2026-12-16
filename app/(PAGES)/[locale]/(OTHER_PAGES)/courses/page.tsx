import Link from "next/link";
import type { LocalePageProps } from "@/lib/i18n";
import { getPageLocale, pageMetadata } from "@/lib/seo";
import PageStructuredData from "@/components/PageStructuredData";
import PageContent from "./page-content";
import { getCourseSchedule } from "@/lib/course-schedule";

export function generateMetadata(props: LocalePageProps) {
  return pageMetadata(props, "/courses");
}

export default async function Page(props: LocalePageProps) {
  const locale = await getPageLocale(props);
  const tr = locale === "tr";
  const questions = tr ? [
    ["İspanyolcaya sıfırdan başlayabilir miyim?", "Evet. A1.1 başlangıç gruplarında Türkçe bilen öğretmenlerle çalışabilirsiniz.", "Öğretmenleri tanıyın", "teachers"],
    ["Online İspanyolca dersleri nasıl yapılıyor?", "Dersler Zoom üzerinden canlı yapılır. Ana dili İspanyolca olan öğretmenlerle konuşma pratiği yaparsınız.", "Ders videolarını izleyin", "videos"],
    ["Kurs ücreti ne kadar?", "Ücret, seçtiğiniz programa ve yaşadığınız ülkeye göre değişir. Fiyat tablosunda grup kurslarının toplam ücretini ve özel derslerin kişi başı ücretini bulabilirsiniz.", "Kurs ücretlerini karşılaştırın", "price"],
    ["Ücretsiz derslere nasıl katılabilirim?", "Dört derslik başlangıç mini kursunun tarihleri ve kayıt durumu için WhatsApp üzerinden bize ulaşın.", "Ücretsiz mini kursu inceleyin", "freecourse"],
  ] : [
    ["Can I start Spanish from scratch?", "Yes. Choose an A1.1 beginner group if you have never studied Spanish.", "Meet our teachers", "teachers"],
    ["How do online classes work?", "Lessons take place live on Zoom. You practise speaking with a native Spanish teacher and take part in class activities.", "Watch class videos", "videos"],
    ["How much do Spanish lessons cost?", "Fees depend on the course and lesson format. The price tables show the duration and cost of group courses and private lessons.", "Compare course fees", "price"],
    ["Can I try a class for free?", "Message the school on WhatsApp to check dates and availability for a beginner trial lesson.", "Explore the free trial", "free-lesson"],
  ];
  const initialCourses = await getCourseSchedule(locale);
  return <>
    <PageStructuredData locale={locale} route="/courses" />
    <PageContent initialCourses={initialCourses} />
    <section className="mx-auto max-w-3xl px-5 py-12">
      <h2 className="text-2xl font-bold mb-6">{tr ? "İspanyolca kursları hakkında sık sorulan sorular" : "Frequently asked questions about Spanish courses"}</h2>
      {questions.map(([question, answer, label, route]) => (
        <details key={route} className="border-b py-4">
          <summary className="cursor-pointer font-semibold">{question}</summary>
          <p className="mt-3">{answer} <Link className="underline underline-offset-4" href={`/${locale}/${route}`}>{label}</Link></p>
        </details>
      ))}
    </section>
  </>;
}
