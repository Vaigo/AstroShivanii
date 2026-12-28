import type { Metadata } from "next";
import BookPage from "./BookPage";

export const metadata: Metadata = {
  title: "परामर्श बुक करें: ज्योतिषी शिवानी — Book a Reading",
  description:
    "ज्योतिषी शिवानी से परामर्श बुक करें: एक सवाल का जवाब 24 घंटे में, बाकी लिखित परामर्श 48 घंटे में, WhatsApp पर। सुरक्षित ऑनलाइन पेमेंट।",
};

export default function Page() {
  return <BookPage />;
}
