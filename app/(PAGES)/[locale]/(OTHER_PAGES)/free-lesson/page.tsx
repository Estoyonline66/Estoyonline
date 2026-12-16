import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GeneralHero from "@/components/GeneralHero";
import { DoubleLeft, DoubleRight, MessagePhone, TeacherIcon } from "@/components/shapes";
import StyledButton from "@/components/StyledButton";
import { dictionaries, type LocalePageProps } from "@/lib/i18n";
import { siteUrl } from "@/lib/seo";

const title = "Free Spanish Trial Lesson with Meli | EstoyOnline";
const description = "Try a live online Spanish lesson for beginners with Meli, a native Spanish speaker. Contact EstoyOnline on WhatsApp for the next available date.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 },
  alternates: { canonical: `${siteUrl}/en/free-lesson` },
  openGraph: {
    title,
    description,
    url: `${siteUrl}/en/free-lesson`,
    type: "website",
    locale: "en_GB",
    images: [{ url: `${siteUrl}/Images/estoyonline_sun.png`, alt: "Free Spanish trial lesson with Meli" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [`${siteUrl}/Images/estoyonline_sun.png`] },
};

export default async function FreeLesson({ params }: LocalePageProps) {
  const { locale } = await params;
  if (locale !== "en") notFound();

  return (
    <main>
      <GeneralHero icon={<TeacherIcon />} text="Free Lesson" />

      <section className="w-full px-4 py-10 text-center">
        <h2 className="font-bold text-xl lg:text-2xl">
          Your <em className="text-secondary not-italic">free Spanish trial lesson</em>
          <br />
          Beginner level · With Meli
        </h2>
        <p className="mt-4 text-base sm:text-lg">
          Learn live with a native Spanish-speaking teacher on Zoom.
        </p>
      </section>

      <section aria-label="Free lesson details" className="relative isolate mx-auto mb-16 w-full max-w-7xl px-4 md:px-20 lg:px-40">
        <span aria-hidden="true" className="pointer-events-none absolute -left-5 top-5 -z-10 h-full max-w-[20vw] overflow-hidden">
          <DoubleLeft className="h-full w-full" />
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute right-0 top-10 -z-10 h-full max-w-[20vw] overflow-hidden">
          <DoubleRight className="relative left-5 h-full w-full" />
        </span>

        <div className="mx-auto max-w-xl text-center">
          <div>
            <h3 className="font-inkfree text-2xl font-extrabold uppercase text-secondary">With Meli</h3>
            <p className="mt-4 text-base leading-relaxed lg:text-lg">
              Join Meli, a native Spanish-speaking teacher, for a free Spanish trial lesson for beginners, live online.
              {" "}You will practise Spanish with her in real time.
            </p>
            <p className="mt-5 font-semibold">Message us on WhatsApp to check the next trial date, time zone and availability.</p>
            <div className="mt-8 flex justify-center">
              <a href={dictionaries.en.home.homewhatsapplink} target="_blank" rel="noopener noreferrer">
                <StyledButton icon={<MessagePhone
                  path={{ fill: "var(--styledButtonHoveredTextColor)", style: { transitionDuration: "300ms" } }}
                  svg={{ className: "size-4" }}
                />}>
                  {dictionaries.en.home.homeAboutButton}
                </StyledButton>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
