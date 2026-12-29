/** Real Google reviews shown on the site, copied word for word from Shivanii's Google profile on 29 December 2026.
 *  Never invent, shorten or correct one, and take one off here when it is gone from Google.
 *  Left out on purpose: reviews by family, one without any text, and one that gives a title Shivanii does not hold.
 */

export interface GoogleReview {
  name: string;
  rating: number;      // 1–5
  text: string;
  date?: string;       // month and year
  by?: string;         // the line Google shows under the name
}

export const GOOGLE_PROFILE = {
  url: "https://share.google/jTbBFOdY9Hy6xOeAK",
  average: 5.0,        // as Google showed it on 29 December 2026
};

export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    name: "M Salunkhe",
    by: "3 reviews",
    rating: 5,
    date: "Nov 2025",
    text: "शिवानी जी से मिलना मेरे लिए एक बहुत ही सकारात्मक अनुभव रहा। उन्होंने मेरी कुंडली को बेहद ध्यान और धैर्य से समझाया। हर सवाल का जवाब दिया और जो उपाय बताए, उनसे सच में जीवन में सुधार महसूस हुआ। ऐसा लगा जैसे कोई अपना हमें सही दिशा दिखा रहा हो। दिल से धन्यवाद शिवानी जी 🙏",
  },
  {
    name: "viney mehta",
    by: "Local Guide · 33 reviews",
    rating: 5,
    date: "Feb 2026",
    text: "I had a wonderful session with Astrologer Ms.Shivani. She listened to my concerns very patiently and answered all the queries and guided the remedies. She is indeed very knowledgeable person. God bless her.",
  },
  {
    name: "Priya",
    by: "2 reviews",
    rating: 5,
    date: "Oct 2025",
    text: "I had a wonderful experience with the astrology consultation with Astro Shivani ji ...she explained my birth chart in detail and answered all my questions patiently. The remedies suggested were simple yet very effective. Truly knowledgeable and genuine guidance. Highly recommended!",
  },
  {
    name: "Alok Kumar Mishra",
    by: "3 reviews · 1 photo",
    rating: 5,
    date: "Feb 2026",
    text: "Truly knowledgeable and genuine guidance. Highly satisfied & recommended.",
  },
  {
    name: "Harsh Kumar",
    by: "Local Guide · 13 reviews · 5 photos",
    rating: 5,
    date: "Jul 2025",
    text: "I had a wonderful consultation experience.\nI feel truly at peace after our session.\nThank you so much for helping people like me with your guidance and accurate predictions.",
  },
  {
    name: "Ashok Kumar",
    by: "1 review",
    rating: 5,
    date: "Jul 2025",
    text: "Highly qualified ,Best in knowledge . Very precise & correct analysis. I would recomend to conult the same ..",
  },
];
