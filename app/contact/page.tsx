import type { Metadata } from "next";
import ContactPage from "./ContactPage";

export const metadata: Metadata = {
  title: { absolute: "ज्योतिषी से बात करें, पहले 10 मिनट मुफ़्त — Astrologer Shivanii" },
  description: "ज्योतिषी शिवानी से WhatsApp पर बात करें। पहले 10 मिनट की बात मुफ़्त है: अपनी बात बताइए, फिर तय कीजिए कि परामर्श चाहिए या नहीं। Talk to an astrologer, first 10 minutes free.",
};

export default function Page() {
  return <ContactPage />;
}
