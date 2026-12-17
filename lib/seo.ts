import stories from "./stories.json";
import type { PriceProps, CourseData } from "./display-prices";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, type Locale, type LocalePageProps } from "@/lib/i18n";

export const siteUrl = "https://estoyonline.es";
export const publicRoutes = ["/", "/courses", "/teachers", "/videos", "/price", "/contact", "/freecourse", "/stories"] as const;
export type PublicRoute = (typeof publicRoutes)[number];

export function pageUrl(locale: Locale, route: PublicRoute) {
  return `${siteUrl}/${locale}${route === "/" ? "" : route}`;
}

export async function getPageLocale({ params }: LocalePageProps): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

export function pageDescription(locale: Locale, route: PublicRoute) {
  const copy = locale === "tr" ? {
    "/": ["Online İspanyolca Kursu ve Canlı Zoom Dersleri", "Ana dili İspanyolca olan öğretmenlerle Zoom üzerinden İspanyolca öğrenin. Türkçe bilen öğretmenlerle başlangıç derslerini ve kurs ücretlerini inceleyin."],
    "/courses": ["Online İspanyolca Kursları ve Ders Programları", "İspanyolca seviyenize uygun kursu seçin. Başlangıç ve üst seviye gruplarının ders günlerini, saatlerini ve programlarını inceleyin."],
    "/teachers": ["Ana Dili İspanyolca Olan Öğretmenlerimiz", "İspanya ve Latin Amerika’da yaşayan İspanyolca öğretmenlerimizi tanıyın. Öğretmenlerin deneyimlerini ve ders yaklaşımlarını keşfedin."],
    "/price": ["Online İspanyolca Kursu ve Özel Ders Fiyatları", "Türkiye’de ve yurt dışında yaşayanlar için İspanyolca grup kurslarının toplam ücretlerini, ders sürelerini ve özel ders fiyatlarını karşılaştırın."],
    "/contact": ["İspanyolca Kursu İçin İletişim ve Kayıt", "Seviyenize uygun İspanyolca grubunu, kayıt koşullarını ve ders saatlerini öğrenmek için EstoyOnline ekibine WhatsApp üzerinden ulaşın."],
    "/stories": ["İspanyolca Öğrenirken | Video Hikâyeleri", "İçerik üreticilerinin gözünden EstoyOnline ile İspanyolca öğrenmeyi keşfedin. Kısa videoları izleyin, konuşmaların Türkçe çevirilerini okuyun."],
    "/videos": ["Online İspanyolca Derslerinden Videolar", "İspanyolca derslerimizden videolar izleyin. Öğretmenlerimizin sınıfta kullandığı etkinlikleri ve öğrencilerin konuşma pratiğini yakından görün."],
    "/freecourse": ["Ücretsiz Online İspanyolca Mini Kursu", "Yeni başlayanlar için dört derslik ücretsiz İspanyolca mini kursunu tanıyın. Zoom derslerinin tarihlerini ve kayıt durumunu WhatsApp üzerinden sorun."],
  } : {
    "/": ["Online Spanish Classes with Native Speakers", "Learn Spanish live on Zoom with native-speaking teachers from Spain and Latin America. Explore beginner classes, group schedules and private lessons."],
    "/courses": ["Online Spanish Courses and Class Schedules", "Find a Spanish class for your level. Compare live Zoom courses, check class days and times and contact the school to join a group."],
    "/teachers": ["Meet Our Native Spanish Teachers", "Meet the teachers from Spain and Latin America who lead our live online Spanish lessons. Read about their backgrounds and teaching styles."],
    "/price": ["Online Spanish Course Fees and Private Lesson Prices", "Compare fees and class hours for online Spanish group courses and private lessons. Check course lengths and payment terms before you enrol."],
    "/contact": ["Contact Our Spanish School and Enrol Online", "Contact EstoyOnline.es on WhatsApp to ask about Spanish course levels, class times and enrolment. Find our school address near Barcelona."],
    "/stories": ["Learning Spanish | Creator Stories", "Watch short videos about learning Spanish with EstoyOnline. Read the English transcripts and explore class routines, teacher introductions and learner support."],
    "/videos": ["Online Spanish Class Videos", "Watch our Spanish teachers and students in action. See how live lessons combine conversation practice with classroom activities."],
    "/freecourse": ["Free Online Spanish Mini Course for Beginners", "Explore a free four-class Spanish course for beginners. Ask the school on WhatsApp about dates, availability, Zoom access and class materials."],
  };
  const [heading, description] = copy[route];
  return { title: heading + " | EstoyOnline", description };
}

export function languageAlternates(route: PublicRoute) {
  return { en: pageUrl("en", route), tr: pageUrl("tr", route), "x-default": pageUrl("en", route) };
}

export async function pageMetadata(props: LocalePageProps, route: PublicRoute): Promise<Metadata> {
  const locale = await getPageLocale(props);
  const { title, description } = pageDescription(locale, route);
  const url = pageUrl(locale, route);
  return {
    title, description,
    alternates: { canonical: url, languages: languageAlternates(route) },
    robots: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 },
    openGraph: {
      title, description, url, siteName: "EstoyOnline.es", type: "website",
      locale: locale === "tr" ? "tr_TR" : "en_GB",
      alternateLocale: locale === "tr" ? "en_GB" : "tr_TR",
      images: [{ url: `${siteUrl}/Images/estoyonline_sun.png`, alt: "EstoyOnline.es" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [`${siteUrl}/Images/estoyonline_sun.png`] },
  };
}

export function pageStructuredData(locale: Locale, route: PublicRoute, prices?: PriceProps["prices"]) {
  const data = dictionaries[locale];
  const url = pageUrl(locale, route);
  const { title, description } = pageDescription(locale, route);
  const organizationId = `${siteUrl}/#organization`;
  const websiteId = `${siteUrl}/#website`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "EducationalOrganization", "@id": organizationId,
      name: "EstoyOnline.es", url: siteUrl,
      logo: `${siteUrl}/Images/estoyonline_sun.png`,
      description: data.home.LearnSpanishdescription,
      sameAs: [data.contact.instagramlink],
      address: {
        "@type": "PostalAddress", streetAddress: "Avenida Arquitecto Eduard Ferrés 12",
        postalCode: "08340", addressLocality: "Vilassar de Mar", addressRegion: "Barcelona", addressCountry: "ES",
      },
      contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: "+34 633 45 22 68", url: data.contact.whatsapplink, availableLanguage: ["Turkish", "English", "Spanish"] },
    },
    { "@type": "WebSite", "@id": websiteId, url: siteUrl, name: "EstoyOnline.es", inLanguage: ["en", "tr"], publisher: { "@id": organizationId } },
    {
      "@type": route === "/contact" ? "ContactPage" : route === "/" || route === "/freecourse" ? "WebPage" : "CollectionPage",
      "@id": `${url}#webpage`, url, name: title, description, inLanguage: locale,
      isPartOf: { "@id": websiteId }, about: { "@id": organizationId },
      ...(["/courses", "/teachers"].includes(route) ? { mainEntity: { "@id": `${url}#${route.slice(1)}` } } : {}),
    },
  ];
  if (route !== "/") {
    const breadcrumb = { "@id": url + "#breadcrumb" };
    graph[2].breadcrumb = breadcrumb;
    graph.push({
      ...breadcrumb, "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: locale === "tr" ? "Ana sayfa" : "Home", item: pageUrl(locale, "/") },
        { "@type": "ListItem", position: 2, name: title.split(" | ")[0], item: url },
      ],
    });
  }
  if (route === "/" || route === "/videos") {
    graph[2].hasPart = [
      ...(route === "/" ? [{
        "@type": "WebPageElement", "@id": url + "#student-comments",
        name: data.testimonials.title, inLanguage: locale, about: { "@id": organizationId },
      }] : []),
      {
        "@type": "WebPageElement", "@id": url + "#story-heading",
        name: locale === "tr" ? "Video Hikayeler" : "Video Stories", inLanguage: locale,
        mentions: stories.map(story => ({
          "@id": pageUrl(locale, "/stories") + "#story-" + story.id,
          name: story[locale].title,
        })),
      },
    ];
  }
  if (route === "/stories") {
    graph[2].mainEntity = {
      "@type": "ItemList",
      itemListElement: stories.map((story, index) => {
        const media = siteUrl + "/stories/" + story.id;
        return {
          "@type": "ListItem", position: index + 1,
          item: {
            "@type": "VideoObject", "@id": url + "#story-" + story.id,
            url: url + "#story-" + story.id,
            name: story[locale].title, description: story[locale].summary,
            thumbnailUrl: media + ".jpg", contentUrl: media + ".mp4",
            uploadDate: story.utc, duration: "PT" + story.duration + "S",
            inLanguage: story.language,
            ...(story.kind === "speech" ? { transcript: story[locale].text } : { text: story[locale].text }),
            isPartOf: { "@id": url + "#webpage" },
            ...(story.author && { creator: { "@type": "Person", name: "@" + story.author, url: "https://www.instagram.com/" + story.author + "/" } }),
            publisher: { "@id": organizationId },
          },
        };
      }),
    };
  }
  if (route === "/price" && prices) {
    // Only group course totals. Private lessons show per-person unit rates.
    const offers = Object.entries(data.price.courses).flatMap(([table, rows]) => {
      if (table === "onlineSpanishTwoTable") return [];
      const region = locale === "en" ? "" : table === "extraSpanishTable" ? "Yurt dışı – " : "Türkiye – ";
      return rows.flatMap((row: CourseData) => {
        const published = row.priceKey ? prices[row.priceKey] : undefined;
        const fixed = row.price?.match(/^(\d+(?:\.\d+)?) ([A-Z]{3})$/);
        const price = published?.amount ?? Number(fixed?.[1]);
        const priceCurrency = published?.currency?.toUpperCase() ?? fixed?.[2];
        if (!Number.isFinite(price) || !priceCurrency) return [];
        return [{ "@type": "Offer", url, price, priceCurrency,
          name: region + row.course, description: row.duration, seller: { "@id": organizationId } }];
      });
    });
    if (offers.length) graph[2].mainEntity = { "@type": "OfferCatalog", name: data.price.PageTitle, itemListElement: offers };
  }
  // Use only courses and profiles actually available on the page. Do not invent
  // reviews, qualifications, prices, video dates or credential claims.
  if (route === "/courses") {
    graph.push({
      "@type": "ItemList", "@id": `${url}#courses`,
      itemListElement: data.courses.accordionData.map((course, index) => ({
        "@type": "ListItem", position: index + 1,
        item: { "@type": "Course", name: course.title, description: course.content[0].contentDescription, inLanguage: locale, provider: { "@id": organizationId } },
      })),
    });
  }
  if (route === "/teachers") {
    graph.push({
      "@type": "ItemList", "@id": `${url}#teachers`,
      itemListElement: data.teachers.teacher.map((teacher, index) => ({
        "@type": "ListItem", position: index + 1,
        item: { "@type": "Person", name: teacher.name, description: teacher.about, worksFor: { "@id": organizationId } },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
