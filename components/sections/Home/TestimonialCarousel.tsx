"use client";
import ImageBox from "@/components/ImageBox";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import { AnimatedSunLogo } from "@/components/shapes/logo";
import { useTranslation } from "@/contexts/TranslationProvider";
import { TestimonialItem } from "@/types/PropTypes";
import { HeartIcon } from "lucide-react";

interface TestimonialData {
  title: string;
  items: TestimonialItem[];
}

export default function TestimonialCarousel() {
  const { t } = useTranslation();
  
  // Dil dosyasından verileri alırken tip güvenliği sağlıyoruz
  const testimonialsData = t("testimonials") as unknown as TestimonialData;
  
  // Fallback verileri
  const defaultTestimonials: TestimonialData = {
    title: "Öğrencilerimiz Ne Diyor?",
    items: [
      {
        image: "/Images/default-avatar.jpg",
        firstComment: "Harika bir eğitim deneyimi yaşadım",
        lastComment: "Harika deneyim",
        personName: "Öğrenci",
        timeAgo: "1 gün önce"
      }
    ]
  };

  const { title = defaultTestimonials.title, items = defaultTestimonials.items } = testimonialsData || {};
  // Match the old 50-second lap without cloning the comments.
  const [viewport] = useEmblaCarousel({ loop: true, align: "start", dragFree: true }, [
    AutoScroll({
      speed: (320 + 16) * items.length / (50 * 60),
      startDelay: 0, stopOnMouseEnter: false, stopOnInteraction: false,
      breakpoints: {
        "(max-width: 497px)": { speed: (274 + 16) * items.length / (50 * 60) },
        "(prefers-reduced-motion: reduce)": { active: false },
      },
    }),
  ]);

  return (
    <section aria-labelledby="student-comments" className="w-full flex flex-col gap-10 items-center justify-center bg-white py-20 px-4 relative overflow-x-hidden md:px-10 lg:px-20 dark:bg-gray-800">
      <h2 id="student-comments" className="font-bold text-xl sm:text-2xl lg:text-4xl text-center dark:text-white">
        {title}
      </h2>
      <AnimatedSunLogo
        svg={{
          className:
            "size-40 sm:size-60 absolute -top-20 left-[calc(100%-5rem)] z-0 sm:left-[calc(100%-7.5rem)] dark:opacity-20",
        }}
      />
      <div ref={viewport} className="relative w-full bg-white dark:bg-gray-700 z-[1] overflow-hidden py-2">
        <ul className="flex gap-4 [touch-action:pan-y_pinch-zoom]">
          {items.map(testimony => (
            <li
              key={testimony.personName}
              className="relative bg-white dark:bg-gray-600 w-[70vw] min-[498px]:w-80 shrink-0 cursor-grab overflow-hidden rounded-xl border p-4 dark:border-gray-500"
            >
              <div className="flex gap-2">
                <span aria-hidden="true" className="w-8 h-8 rounded-full overflow-hidden shrink-0">
                  <ImageBox
                    src={testimony.image}
                    width={32} height={32} draggable={false}
                    className="w-full h-full object-cover object-center"
                  />
                </span>
                <div className="w-full flex flex-col gap-3">
                  <div className="w-full flex min-[360px]:items-center justify-between flex-col-reverse min-[360px]:flex-row">
                    <strong className="text-sm shrink max-w-full min-[360px]:max-w-[40%] break-words dark:text-white">
                      {testimony.personName}
                    </strong>
                    <span className="w-full justify-between min-[360px]:justify-start min-[360px]:w-fit flex items-center gap-2 shrink-0">
                      <em className="text-xs not-italic text-neutral-400 dark:text-gray-300">
                        {testimony.timeAgo}
                      </em>
                      <div className="flex items-center gap-2">
                        <HeartIcon
                          className="text-transparent w-5 h-5 shrink-0"
                          fill="#EB0004"
                          fillOpacity={30}
                        />
                        <span className="w-5 h-5 bg-neutral-300 dark:bg-gray-400 shrink-0 rounded-full"></span>
                      </div>
                    </span>
                  </div>
                  <blockquote className="text-xs dark:text-gray-200">{testimony.firstComment}</blockquote>
                  <div className="mt-7 w-full flex flex-col items-center gap-2 text-center">
                    <strong className="text-sm dark:text-white">{testimony.personName}</strong>
                    <q className="text-xs dark:text-gray-300">{testimony.lastComment}</q>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
