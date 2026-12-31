/**
 * Content for the Extras page.
 */

export interface Photo {
  /** Path under `public/`, e.g. `/extras/soccer.jpg`. Omit for an empty frame. */
  src?: string;
  alt: string;
  /** Shown centred in the frame while there's no photo. */
  caption: string;
  /** Intrinsic size, so the browser can reserve the box before it loads. */
  width?: number;
  height?: number;
}

export type HobbyIcon = 'soccer' | 'billiards' | 'f1' | 'gym';

export interface Hobby {
  name: string;
  icon: HobbyIcon;
}

/** Grid area in the food collage: `a` is the hero plate. */
export type FoodArea = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g';

export type PlaceKind = 'visited' | 'loved' | 'next';

export interface Place {
  name: string;
  lon: number;
  lat: number;
  kind: PlaceKind;
  /**
   * Country to shade. Must match a name in the map data exactly
   */
  country?: string;
}

export interface Goal {
  text: string;
}

export const EXTRAS = {
  title: { lead: 'My', accent: 'after hours' },
  subtitle: 'The other side of me you won’t see on the resume',

  hobbies: {
    title: 'things i do for fun',
    photos: [
      { alt: '[describe the photo]', caption: 'hobby photo 1' },
      { alt: '[describe the photo]', caption: 'hobby photo 2' },
    ] satisfies Photo[] as Photo[],
    paragraphs: [
      'most of my free time goes to things with a scoreboard. i like having something to chase outside of work, and i like to be competitive when i get to be. these are some of the activities i do/watch every now and then and can yap about for hours :)',
    ],
    items: [
      { name: 'football', icon: 'soccer' },
      { name: 'billiards', icon: 'billiards' },
      { name: 'formula 1', icon: 'f1' },
      { name: 'the gym', icon: 'gym' },
    ] satisfies Hobby[] as Hobby[],
  },

  music: {
    title: 'always on repeat',
    paragraphs: [
      'music is always on in the background for me. i love various genres and artists, and i make it one of my main personality traits. i care about it enough that i have built a personal website to mimic the Billboard charts and personalize it to my own taste ♫',
      'you can take a look at my current songs on repeat through the website below! there are also the option to explore my past rankings, though it is a pretty deep rabbit hole if you ask me.'
    ],
    /** The music ranking app, linked under the paragraphs. */
    app: {
      label: 'my music ranking app',
      name: 'CycleBoard',
      url: 'https://music-rank-193652486981.us-central1.run.app/',
    },
  },

  food: {
    title: 'my love to good food',
    photos: [
      { area: 'a', alt: '[describe the dish]', caption: 'all-time favorite plate' },
      { area: 'b', alt: '[describe the dish]', caption: 'food photo' },
      { area: 'c', alt: '[describe the dish]', caption: 'food photo' },
      { area: 'd', alt: '[describe the dish]', caption: 'food photo' },
      { area: 'e', alt: '[describe the dish]', caption: 'food photo' },
      { area: 'f', alt: '[describe the dish]', caption: 'food photo' },
      { area: 'g', alt: '[describe the dish]', caption: 'food photo' },
    ] satisfies (Photo & { area: FoodArea })[] as (Photo & { area: FoodArea })[],
    paragraphs: [
      'someone once said to me: "good food is the cure to all sadness." i like to think that way whenever i feel down, and even when i am happy, i always make time to enjoy a good meal with good company.',
      'being viet has given me access to so much good food, along with a deep appreciation for the different cultures and tastes around me.',
    ],
  },

  travel: {
    title: "around the world",
    paragraphs: [
      'while not being the most serial traveler, i am lucky to have so many precious memories from traveling to different cities and explore more than i ever imagined possible.',
      'here is a small collection of the places i have visited and loved along the way, along with the green flags that mark my next dream getaways!',
    ],
    /** Small row of three under the paragraphs. */
    photos: [
      { alt: '[describe the photo]', caption: 'travel photo 1' },
      { alt: '[describe the photo]', caption: 'travel photo 2' },
      { alt: '[describe the photo]', caption: 'travel photo 3' },
    ] satisfies Photo[] as Photo[],
    places: [
      // loved
      { name: 'Chicago', lon: -87.63, lat: 41.878, kind: 'loved', country: 'United States of America' },
      { name: 'Hanoi', lon: 105.834, lat: 21.028, kind: 'loved', country: 'Vietnam' },
      { name: 'Santorini', lon: 25.461, lat: 36.393, kind: 'loved', country: 'Greece' },
      // been there
      { name: 'Washington, D.C.', lon: -77.037, lat: 38.907, kind: 'visited', country: 'United States of America' },
      { name: 'Los Angeles', lon: -118.244, lat: 34.052, kind: 'visited', country: 'United States of America' },
      { name: 'New York', lon: -74.006, lat: 40.713, kind: 'visited', country: 'United States of America' },
      { name: 'Gettysburg', lon: -77.231, lat: 39.831, kind: 'visited', country: 'United States of America' },
      { name: 'Columbus', lon: -82.999, lat: 39.961, kind: 'visited', country: 'United States of America' },
      { name: 'New Orleans', lon: -90.072, lat: 29.951, kind: 'visited', country: 'United States of America' },
      { name: 'San Francisco', lon: -122.419, lat: 37.775, kind: 'visited', country: 'United States of America' },
      { name: 'Tampa', lon: -82.457, lat: 27.951, kind: 'visited', country: 'United States of America' },
      { name: 'Boston', lon: -71.059, lat: 42.36, kind: 'visited', country: 'United States of America' },
      { name: 'Seattle', lon: -122.332, lat: 47.606, kind: 'visited', country: 'United States of America' },
      { name: 'Nashville', lon: -86.781, lat: 36.163, kind: 'visited', country: 'United States of America' },
      { name: 'Paris', lon: 2.352, lat: 48.857, kind: 'visited', country: 'France' },
      { name: 'Leipzig', lon: 12.375, lat: 51.34, kind: 'visited', country: 'Germany' },
      { name: 'Berlin', lon: 13.405, lat: 52.52, kind: 'visited', country: 'Germany' },
      { name: 'Manchester', lon: -2.243, lat: 53.481, kind: 'visited', country: 'United Kingdom' },
      { name: 'London', lon: -0.128, lat: 51.507, kind: 'visited', country: 'United Kingdom' },
      { name: 'Portsmouth', lon: -1.087, lat: 50.805, kind: 'visited', country: 'United Kingdom' },
      { name: 'Bangkok', lon: 100.502, lat: 13.756, kind: 'visited', country: 'Thailand' },
      { name: 'Ho Chi Minh City', lon: 106.63, lat: 10.823, kind: 'visited', country: 'Vietnam' },
      { name: 'Da Nang', lon: 108.202, lat: 16.054, kind: 'visited', country: 'Vietnam' },
      { name: 'Hue', lon: 107.59, lat: 16.464, kind: 'visited', country: 'Vietnam' },
      // next up
      { name: 'Tokyo', lon: 139.65, lat: 35.676, kind: 'next', country: 'Japan' },
      { name: 'Miami', lon: -80.192, lat: 25.762, kind: 'next', country: 'United States of America' },
      { name: 'Las Vegas', lon: -115.14, lat: 36.17, kind: 'next', country: 'United States of America' },
      { name: 'Singapore', lon: 103.82, lat: 1.352, kind: 'next' },
    ] satisfies Place[] as Place[],
  },

  goals: {
    title: 'future goals',
    items: [
      { text: 'learn how to DJ'},
      { text: 'go to a Drake concert' },
      { text: 'buy a Porsche' },
      { text: 'run a rack of 9-ball off the break'},
    ] satisfies Goal[] as Goal[],
  },

  facts: {
    title: 'more things i love',
    items: ['mango matcha lattes', 'being in good company', 'raves', 'vinyl collecting', 'watching car flipping videos'],
  },

  recommend: {
    title: 'want to recommend something to me?',
  },
};

