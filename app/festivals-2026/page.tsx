import FestivalCalendar, { festivalCalendarMetadata } from "@/components/FestivalCalendar";

export const generateMetadata = () => festivalCalendarMetadata(2026);

export default function Page() {
  return <FestivalCalendar year={2026} other={2027} />;
}
