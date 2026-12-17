"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/contexts/TranslationProvider";
import stories from "@/lib/stories.json";
import styles from "./StoryCarousel.module.css";

function useStories(startIndex: number) {
  const { language } = useTranslation();
  const locale: "tr" | "en" = language === "tr" ? "tr" : "en";
  const [viewport, api] = useEmblaCarousel({
    loop: true, startIndex, align: "center",
    watchDrag: (_, event) => !(event.target instanceof HTMLVideoElement),
  });
  const [current, setCurrent] = useState(startIndex);
  useEffect(() => {
    if (!api) return;
    function select() {
      if (!api) return;
      const active = api.selectedScrollSnap();
      setCurrent(active);
      api.slideNodes().forEach((slide, i) => {
        if (i !== active) slide.querySelector("video")?.pause();
      });
    }
    select();
    api.on("select", select);
    return () => { api.off("select", select); };
  }, [api]);
  return { viewport, api, current, locale, tr: locale === "tr" };
}

function Controls({ carousel }: { carousel: ReturnType<typeof useStories> }) {
  const { api, current, tr } = carousel;
  return (
    <div className={styles.controls}>
      <button type="button" aria-label={tr ? "Önceki hikâye" : "Previous story"} onClick={() => api?.scrollPrev()}><ChevronLeft /></button>
      <span aria-live="polite" aria-atomic="true">{current + 1} / {stories.length}</span>
      <button type="button" aria-label={tr ? "Sonraki hikâye" : "Next story"} onClick={() => api?.scrollNext()}><ChevronRight /></button>
    </div>
  );
}

export function StoryAlbum({ startIndex = 0, close }: { startIndex?: number; close?: () => void }) {
  const carousel = useStories(startIndex);
  const { api, current, viewport, locale, tr } = carousel;
  useEffect(() => {
    if (!api) return;
    function readHash() {
      const index = stories.findIndex(s => location.hash === "#story-" + s.id);
      if (index >= 0) api?.scrollTo(index, true);
    }
    if (!close) {
      readHash();
      window.addEventListener("hashchange", readHash);
    }
    return () => window.removeEventListener("hashchange", readHash);
  }, [api, close]);
  return (
    <section className={styles.album} aria-label={tr ? "Video albümü" : "Video album"}
      onKeyDown={e => {
        if (e.target instanceof HTMLVideoElement || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "ArrowLeft") api?.scrollPrev();
        if (e.key === "ArrowRight") api?.scrollNext();
      }}>
      <div className={styles.bar}>
        {close && <strong>{tr ? "Video hikâyeleri" : "Creator stories"}</strong>}
        <Controls carousel={carousel} />
        {close && <button className={styles.close} aria-label={tr ? "Albümü kapat" : "Close album"} onClick={close}><X /></button>}
      </div>
      <div className={styles.viewport} ref={viewport}>
        <div className={styles.track}>
          {stories.map((story, i) => {
            const media = "/stories/" + story.id;
            const title = story[locale].title;
            return (
              <div key={story.id} className={styles.slide} data-active={current === i}
                onClick={() => { if (i !== current) api?.scrollTo(i); }}>
                <article id={"story-" + story.id} inert={!!api && current !== i} className={styles.card}>
                  <video controls playsInline preload="none" aria-label={title} poster={media + ".jpg"} src={media + ".mp4"} />
                  <div className={styles.copy}>
                    {story.author && <a href={"https://www.instagram.com/" + story.author + "/"} rel="sponsored noopener noreferrer" target="_blank">@{story.author}</a>}
                    <h2>{title}</h2>
                    {story.archive && <small className="block mb-3 text-neutral-600">{tr ? "Bu paylaşım eski bir döneme aittir. Güncel bilgileri kontrol edin." : "This is an earlier post. Please check the current details."} <a href={`/${locale}/courses`}>{tr ? "Ders programı" : "Schedule"}</a> · <a href={`/${locale}/price`}>{tr ? "Ücretler" : "Fees"}</a></small>}
                    <p>{story[locale].text}</p>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function StoryCarousel() {
  const { language } = useTranslation();
  const tr = language === "tr";
  const locale = tr ? "tr" : "en";
  const [viewport, api] = useEmblaCarousel({ loop: true, dragFree: true }, [
    AutoScroll({
      speed: 0.8, startDelay: 0, stopOnMouseEnter: true, stopOnInteraction: false,
      breakpoints: { "(prefers-reduced-motion: reduce)": { active: false } },
    }),
  ]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const scroll = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? undefined : api?.plugins().autoScroll;
    scroll?.stop();
    const modal = dialog.current!;
    modal.querySelector("button")?.focus({ preventScroll: true });
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      if (!api?.rootNode().matches(":hover, :has(:focus-visible)")) scroll?.play();
    };
  }, [open, api]);
  return (
    <section className={styles.strip} aria-labelledby="story-heading">
      <h2 id="story-heading" className="mb-10 text-center text-xl font-bold sm:text-2xl lg:text-4xl">
        {tr ? "Video Hikayeler" : "Video Stories"}
      </h2>
      <div className={styles.viewport} ref={viewport}>
        <div className={styles.track}>
          {stories.map((story, i) => (
            <div className={styles.preview} key={story.id}>
              <a href={"/" + locale + "/stories#story-" + story.id} aria-haspopup="dialog"
                onClick={e => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !dialog.current?.showModal) return;
                  e.preventDefault();
                  dialog.current.showModal();
                  setOpen(i);
                }}>
                <span className={styles.poster}>
                  <Image src={"/stories/" + story.id + ".jpg"} fill sizes="280px" alt="" draggable={false} />
                  <span><Play size={16} fill="currentColor" /></span>
                </span>
                <span className={styles.label}>
                  <small>{tr ? "Bölüm" : "Part"} {i + 1}</small>
                  <strong>{story[locale].title}</strong>
                  {story.author && <span>@{story.author}</span>}
                </span>
              </a>
            </div>
          ))}
        </div>
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-label={tr ? "Video hikâyeleri" : "Creator stories"}
        onClose={() => setOpen(null)} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {open !== null && <StoryAlbum startIndex={open} close={() => dialog.current?.close()} />}
      </dialog>
    </section>
  );
}
