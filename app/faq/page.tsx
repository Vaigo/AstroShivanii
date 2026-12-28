import type { Metadata } from "next";
import { FAQS } from "@/lib/faq";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqList from "./FaqList";

export const metadata: Metadata = {
  title: "आम सवाल: बुकिंग, दाम, सही जन्म समय, प्राइवेसी — FAQ",
  description:
    "परामर्श से जुड़े आम सवाल: बुकिंग कैसे होती है, जन्म समय न पता हो तो क्या करें, जवाब कब मिलता है, पैसे वापसी का नियम और आपकी जानकारी की सुरक्षा।",
  alternates: { canonical: "/faq/" },
};

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q.en,
      acceptedAnswer: { "@type": "Answer", text: f.a.en },
    })),
  };

  return (
    <section className="section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="container" style={{ maxWidth: "760px", paddingBottom: 0 }}>
        <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: "FAQ" }]} />
      </div>
      <FaqList />
    </section>
  );
}
