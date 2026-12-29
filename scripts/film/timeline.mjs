/**
 * The showcase film as data: what is on screen from which beat, where each take is entered, what the taps are, and where the view looks.
 * Everything is in beats of the music (105 a minute, 18 bars of 4). To change the story, change this file. No imports: the stage loads it too.
 */
export const BPM = 105;
export const BEAT = 60 / BPM;
export const FPS = 30;
export const BARS = 18;
export const BEATS = BARS * 4;
export const SECONDS = BEATS * BEAT;
export const FRAMES = Math.round(SECONDS * FPS);
export const at = (beat) => beat * BEAT;
export const CUTS = { wide: { width: 1920, height: 1080 }, tall: { width: 1080, height: 1920 } };

/** What the owner says, as it is sent, with the beat each word is heard on: one word every half beat. */
export const SAID = "We're closing early this Saturday, and add a button under 'Try it now' that takes people to the demo.";
export const SAID_FROM = 5.5;
export const words = (text) => text.split(" ");
export const saidAt = (index) => SAID_FROM + index / 2;
/** The spoken words, big: three breaths, each shown word by word. The counts add up to the whole sentence. */
export const BREATHS = [5, 8, 6];

/** Taps and clicks (the beat each lands on), in their takes' own names (takes.mjs plays them, the stage draws the finger, the music a small sound). */
export const TAPS = [
  { beat: 4, take: "say", what: "Quick changes" },
  { beat: 5, take: "say", what: "the microphone" },
  { beat: 15, take: "say", what: "Ask AI" },
  { beat: 18, take: "say", what: "2:00 pm" },
  { beat: 25, take: "tap", what: "the headline" },
  { beat: 29, take: "swap", what: "the photo" },
  { beat: 30, take: "swap", what: "Choose a photo" },
  { beat: 33, take: "yes", what: "Yes, closed" },
  { beat: 37, take: "ask", what: "the ask box" },
  { beat: 41, take: "ask", what: "Ask AI" },
  { beat: 43, take: "ask", what: "Build" },
  { beat: 49, take: "page", what: "Publish" },
  { beat: 50, take: "page", what: "Publish, on Ready to publish" },
  { beat: 52, take: "live", what: "the menu" },
  { beat: 54, take: "undo", what: "Undo last change" },
  { beat: 55, take: "undo", what: "Publish, on Ready to publish" },
];

/** What changes on screen because of them, for the table and the checks. */
export const CHANGES = [
  { beat: 16, after: 15, what: "The site says back what it understood" },
  { beat: 20, after: 18, what: "The closing time" },
  { beat: 21, after: 18, what: "The announcement" },
  { beat: 22, after: 18, what: "The new button" },
  { beat: 23, after: 18, what: "All three as a visitor sees them" },
  { beat: 25.8, after: 25, what: "The headline, as it is typed" },
  { beat: 31, after: 30, what: "The new photo (the upload is cut out)" },
  { beat: 34, after: 33, what: "New Year's Day is closed" },
  { beat: 41.5, after: 41, what: "What it understood" },
  { beat: 44, after: 43, what: "The new page (the building is cut out)" },
  { beat: 51, after: 50, what: "The visitor's page, in the menu (the minutes are cut out)" },
  { beat: 57, after: 55, what: "The page is out of the menu again (the minutes are cut out)" },
];

/** The beats the new page's three offers come in on, one after another, after its headline. */
export const OFFERS = [45, 46, 47];

/** The beats the three strips change on; `LIVE` is when the strips become a visitor's page. */
export const STRIPS = [
  { change: 20, name: "hours" },
  { change: 21, name: "notice" },
  { change: 22, name: "button" },
];
export const LIVE = 23;

/** The cuts: every beat where one picture gives way to another. `soft`: only the words change, the picture runs on. */
export const SHOTS = [
  { from: 0, name: "logo", ground: "green" },
  { from: 1, name: "hook", ground: "green" },
  { from: 5, name: "say", ground: "green", soft: true },
  { from: 16, name: "sayback", ground: "paper" },
  { from: 19, name: "three", ground: "paper" },
  { from: 24, name: "tap", ground: "green" },
  { from: 28, name: "swap", ground: "paper" },
  { from: 32, name: "yes", ground: "green" },
  { from: 36, name: "ask", ground: "paper" },
  { from: 44, name: "page", ground: "paper" },
  { from: 48, name: "publish", ground: "paper", soft: true },
  { from: 51, name: "live", ground: "paper" },
  { from: 53, name: "undo", ground: "paper" },
  { from: 56, name: "undone", ground: "paper" },
  { from: 58, name: "close", ground: "green" },
];

/** The big words. `accent` is a line in the serif: one here, and its answer in the close. `wide` is how they break in the wide cut, where they stand beside a computer. */
export const WORDS = [
  { from: 1, to: 5, lines: ["Say it."] },
  { from: 2, to: 5, lines: ["Your website", "changes."], accent: true },
  { from: 16, to: 19, lines: ["It checks", "with you."] },
  { from: 19, to: 24, lines: ["One sentence.", "Three changes."] },
  { from: 24, to: 28, lines: ["Tap it."] },
  { from: 28, to: 32, lines: ["Swap it."] },
  { from: 32, to: 36, lines: ["It even asks."], size: { wide: 136 } },
  { from: 36, to: 44, lines: ["Ask for more."], wide: ["Ask for", "more."] },
  { from: 44, to: 48, lines: ["A whole", "new page."], wide: ["A whole", "new", "page."] },
  { from: 48, to: 51, lines: ["Publish."], size: { wide: 126 } },
  { from: 51, to: 53, lines: ["Live in", "minutes."] },
  { from: 53, to: 58, lines: ["Changed your", "mind? Undo."], wide: ["Changed", "your mind?", "Undo."], size: { wide: 94 } },
];

/** The close, line by line; everything is up from `logo` to the end, nine beats. */
export const CLOSE = { price: 58, then: 60, hosting: 61, logo: 63, words: { price: ["A custom website", "for $750."], then: ["Then change it", ["as easily as", "sending a text."]], hosting: "plus hosting from $17 a month", button: "Try editing this site" } };
