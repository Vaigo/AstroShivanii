/** The pages of 2027, in the order people ask for them: the strip on the homepage and under every page of the year.
 *  Plain data without imports, so that it can go to the browser. Before each October write the next year's. */
export interface YearLink { href: string; hi: string; en: string }

export const YEAR_LINKS: YearLink[] = [
  { href: "/festivals-2027/", hi: "व्रत-त्योहार 2027", en: "Festivals 2027" },
  { href: "/festivals/makar-sankranti-2027/", hi: "मकर संक्रांति", en: "Makar Sankranti" },
  { href: "/vrat/ekadashi-2027/", hi: "एकादशी 2027", en: "Ekadashi 2027" },
  { href: "/vrat/purnima-2027/", hi: "पूर्णिमा 2027", en: "Purnima 2027" },
  { href: "/vrat/amavasya-2027/", hi: "अमावस्या 2027", en: "Amavasya 2027" },
  { href: "/vrat/pradosh-vrat-2027/", hi: "प्रदोष व्रत 2027", en: "Pradosh Vrat 2027" },
  { href: "/vrat/sankashti-chaturthi-2027/", hi: "संकष्टी चतुर्थी 2027", en: "Sankashti Chaturthi 2027" },
  { href: "/muhurta/vivah-muhurat-2027/", hi: "शादी के मुहूर्त 2027", en: "Wedding Dates 2027" },
  { href: "/muhurta/", hi: "शुभ मुहूर्त 2027", en: "Shubh Muhurat 2027" },
  { href: "/gochar-2027/", hi: "ग्रह गोचर 2027", en: "Gochar 2027" },
  { href: "/gochar-2027/shani/", hi: "शनि गोचर 2027", en: "Saturn Transit 2027" },
  { href: "/gochar-2027/guru/", hi: "गुरु गोचर 2027", en: "Jupiter Transit 2027" },
  { href: "/grahan-2027/", hi: "ग्रहण 2027", en: "Eclipses 2027" },
  { href: "/rashifal-2027/", hi: "राशिफल 2027", en: "Rashifal 2027" },
];
