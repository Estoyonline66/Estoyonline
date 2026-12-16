"use client";
import GeneralHero from "@/components/GeneralHero";
// import MapComponent from "@/components/sections/Contact/MapContainer";
import {
  MapPinCustom,
  MessagePhone,
  SingleLineShortLeft,
  SingleLineShortRight,
} from "@/components/shapes";
import StyledButton from "@/components/StyledButton";
import { useTranslation } from "@/contexts/TranslationProvider";
import { useIsMobile } from "@/lib/hooks/useMobile";
import { ContactData } from "@/types/PropTypes";
import clsx from "clsx";


export default function Freecourse() {
  const sm = useIsMobile(640);
  const { t, language } = useTranslation();
  const Data: ContactData = t("contact");
  const tr = language === "tr";

  return (
    <>

      <GeneralHero
        icon={
          <MessagePhone
            path={{
              fill: "none",
              stroke: "#FEFEFE",
            }}
          />
        }
        text={tr ? "Ücretsiz İspanyolca mini kursu" : "Free Spanish mini course"}
      />

      <section className="mx-auto max-w-2xl px-4 py-10 text-center space-y-4">
        <h2 className="text-xl font-semibold">{tr ? "Yeni başlayanlar için dört canlı ders" : "Four live lessons for beginners"}</h2>
        <p>{tr ? "İspanyolcaya sıfırdan başlıyorsanız dört derslik ücretsiz mini kursumuza Zoom üzerinden katılabilirsiniz." : "If you’re starting Spanish from scratch, join our free four-class mini course on Zoom."}</p>
        <p>{tr ? "Bir sonraki grubun tarihlerini ve kontenjanını WhatsApp üzerinden sorun. Kayıt sonrasında Zoom bağlantısını ve ders materyallerini sizinle paylaşacağız." : "Ask us on WhatsApp about dates and places in the next group. Once you register, we’ll send you the Zoom link and lesson materials."}</p>
      </section>

      <section className="w-full mt-10 bg-white isolate relative grid grid-cols-1 sm:grid-cols-2 items-center justify-center overflow-hidden">
        <div className="w-full h-full isolate px-4 relative py-14 md:px-10 lg:px-20 flex flex-col gap-5">
          <span
            className={clsx(
              "absolute size-full bg-[#DEEBFE] top-0 left-0 -z-10",
              sm ? "contact-shape-bottom" : "contact-shape-left"
            )}
          />
          <span className="absolute h-full -left-2 top-0 pointer-events-none -z-10">
            <SingleLineShortLeft className="h-[calc(100%+2rem)]" />
          </span>
          <strong className="text-lg sm:text-xl lg:text-2xl">
            {Data.needAssistance}
          </strong>
          <p>{Data.contactDescription}</p>
          <div className="w-full mt-2 flex items-center justify-center sm:justify-start">
            <a href={Data.whatsapplink} target="_blank">
              <StyledButton
                icon={
                  <MessagePhone
                    path={{
                      fill: "var(--styledButtonHoveredTextColor)",
                      style: {
                        transitionDuration: "300ms",
                      },
                    }}
                    svg={{
                      className: "size-4",
                    }}
                  />
                }
              >
                {" "}
                {Data.officeContactButton}
              </StyledButton>
            </a>
          </div>
        </div>
        <div className="w-full isolate flex flex-col items-center  px-4 relative py-14 md:px-10 lg:px-20 gap-5">
          <span
            className={clsx(
              "absolute size-full bg-[#DEEBFE] top-0 left-0 -z-10",
              sm ? "contact-shape-top" : "contact-shape-right"
            )}
          />
          <span className="absolute h-full right-0 top-0 pointer-events-none -z-10">
            <SingleLineShortRight className="h-[calc(100%+2rem)] translate-x-2 -z-10" />
          </span>
          <span className="size-10">
            <MapPinCustom className="size-full" />
          </span>
          <strong>{Data.officeAddressTitle}</strong>
          <address className="w-full text-center max-w-[25ch]">
            {Data.officeAddressDescription}
          </address>
        </div>
      </section>

      {/* Harita kaldırıldı */}
      {/* <section className="w-full mt-10 z-[-1]">
        <MapComponent />
      </section> */}
    </>
  );
}
