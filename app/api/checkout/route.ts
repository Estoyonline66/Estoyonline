import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getCourseMap } from "./text";
import { isLessonType, lessonLabels } from "@/lib/lesson-types";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2023-10-16",
});

export async function POST(req: NextRequest) {
  try {
    const { studentNames, courseKey, locale, lessonType } = await req.json();

    if (lessonType != null && !isLessonType(lessonType)) {
      return NextResponse.json({ error: "Invalid lesson type" }, { status: 400 });
    }
    const selectedLessonType = isLessonType(lessonType) ? lessonType : null;

    console.log("📩 Received courseKey:", courseKey, "LessonType:", lessonType);
    
    // Blob'dan güncel fiyatları çek
    const currentCourseMap = await getCourseMap();
    const course = currentCourseMap[courseKey];
    
    console.log("📦 Resolved course:", course);
    console.log("🌐 Locale:", locale);

    if (!course) {
      return NextResponse.json({ error: "Invalid course" }, { status: 400 });
    }

    const origin = req.headers.get("origin") || "https://estoyonline.es";
    const pathPrefix = locale === "tr" ? "/tr" : "/en";
    console.log("🌍 Origin:", origin, "Path prefix:", pathPrefix);

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: course.currency,
            product_data: {
              name: selectedLessonType
                ? `${course.name} (${
                    lessonLabels[selectedLessonType].payment
                  })`
                : course.name,
            },
            // Tutarı kuruş/cent cinsine çevir (x100)
            unit_amount: Math.round(course.amount * 100),
          },
          quantity: 1,
        },
      ],
      success_url: `${origin}${pathPrefix}/payment?course=${encodeURIComponent(courseKey)}&status=success`,
      cancel_url: `${origin}${pathPrefix}/payment?course=${encodeURIComponent(courseKey)}&status=cancel`,
      metadata: { 
        studentNames: JSON.stringify(studentNames), 
        courseKey: lessonType ? `${courseKey}_${lessonType}` : courseKey, 
        locale 
      },
    });

    console.log("✅ Stripe session created:", session.id);

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("❌ Stripe checkout error:", err);
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
