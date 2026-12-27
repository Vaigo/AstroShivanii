import FestivalCalendar, { festivalCalendarMetadata } from "@/components/FestivalCalendar";

export const generateMetadata = () => festivalCalendarMetadata(2027);

export default function Page() {
  return <FestivalCalendar year={2027} other={2026} />;
}
