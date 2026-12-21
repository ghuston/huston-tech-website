# The three Home directions: the judge's pick

Written on 2026-12-20 by a judge panel that built none of the three: three judges each looked through one lens (the
five-second goal on a phone, the style guide and craft, accessibility and honesty), then a chief judge checked their
claims against the screenshots and wrote this page. The screenshots were taken at 390 x 844 and 1440 x 900 with motion
off. Screenshot names below (for example "direction C, home-390-first.png") are the run's own files and are not kept in
the repo; open the preview links to see the same pages.

| Direction | Branch | Preview |
|---|---|---|
| A, "Try it here" | `feat/home-a-try-it` | https://feat-home-a-try-it-huston-site.granthuston7.workers.dev/ |
| B, "One edit, start to finish" | `feat/home-b-one-edit` | https://feat-home-b-one-edit-huston-site.granthuston7.workers.dev/ |
| C, "The two of us" | `feat/home-c-two-of-us` | https://feat-home-c-two-of-us-huston-site.granthuston7.workers.dev/ |

On these three previews only Home differs. Their Business apps page still shows the old Systems words.

## 1. The pick

Direction C, "The two of us", wins: it is the only one where a phone visitor sees the two real people in the first five seconds, right under the words that promise them.

## 2. Scores

Each column is out of 10.

| Direction | Five-second goal (phone) | Style guide and craft | Accessibility | Honesty | Total (out of 40) |
|---|---|---|---|---|---|
| A, Try it here | 7 | 5 | 8 | 7 | 27 |
| B, One edit, start to finish | 6 | 6 | 7 | 8 | 27 |
| C, The two of us | 8 | 7 | 7 | 9 | 31 |

## 3. Why this one

On a phone, C's first screen reads: what we sell, then Grant and Anaise smiling with their names and who does what, then the pitch, the price and the button. It is the only direction that shows "two real people" and does not just say it. A and B open with the same words and no face. A's photo is about five screens down and B's is about eight and a half, so most phone visitors would never see it. A is best at getting someone to try the editor and B has the clearest picture of one edit, and both can be added to C; C's own weak spot, a button that sits too low, is a small layout fix.

## 4. What each direction got right and wrong

**A, Try it here**
- Right: the first phone screen. Clear words, a bold price, and the button in the middle of the screen where a thumb reaches. The editor follows on the second phone screen.
- Wrong: no face until about five phone screens down, and then it is a small round photo. Before that, "two real people" is a claim and a small grey name line.
- Wrong: the picture of the editor (first desktop screen, second phone screen) does not hold up. The headline marked "Tap" never changes, and the shop's photo is two ovals. The "Read the blog" link is missing at the end of the blog section, and the desktop headline wraps to four lines, which the style guide does not allow.

**B, One edit, start to finish**
- Right: the before-and-after picture (first desktop screen, second phone screen). "You say: Change Saturday to 9 to 2." then "Live". It explains the offer faster than anything else in the three.
- Wrong: the second phone screen starts "Why hire me" and runs almost two screens of technical checks before a visitor has seen a sample site, the editor or a face. The couple's photo is about eight and a half screens down.
- Wrong: its first phone screen is the same as A's with a smaller price line. Corner Loaf, the made-up shop, looks like a real client's before and after.

**C, The two of us**
- Right: the first screen, phone and desktop. The photo, the names and "Grant builds it. Anaise designs it and checks it." sit right under the headline.
- Right: the second phone screen is the six sample sites, so "show me what you make" is answered with things to open.
- Wrong: on the first phone screen the button is in the last 100 pixels and the call link touches the bottom edge. Nothing shows the editor until about three and a half screens down.

## 5. What to take from the other two

1. **First screen, price line.** Make it bold, as in A. Keep C's size so the screen does not get taller. (From A.)
2. **Page order.** Move the editor videos and "Try it yourself:" up to third place, straight after the sample sites and ahead of the two offer boxes. A shows the editor before the offers. C makes a phone visitor wait about three and a half screens. (From A.)
3. **Editor section.** Open it with B's before-and-after picture: "Open Saturday 8 to 12", "You say: Change Saturday to 9 to 2.", "Live", "Open Saturday 9 to 2" and the two check marks. Use "Live" alone. Keep B's hidden description that reads every word of the picture to screen readers. On desktop the picture can fill the empty space beside "Try it yourself:". It needs a visible note that Corner Loaf is made up. That note is not in the approved words, so Grant has to write it. (From B.)
4. **Sample sites.** Make each sample's name a small heading with one link that covers the whole card, as A does. Keep C's look: picture on a card, name and trade underneath with no box. (From A.)
5. **From the blog.** Put the "Read the blog" link inside the blog section, as B does. (From B.)

## 6. Must fix in the winner before it ships

1. **The main button is too low on a phone.** It sits at 741 to 795 of the 844-pixel screen, and "Book a free 20-minute call" touches the bottom edge. A real phone browser shows less, about 660 to 750 pixels, so the button would be off screen at first. Make the photo shorter, or move the button and call link up under the photo caption, then check at 390 x 664. Give the small top line more room too; it is jammed under the header. Screenshot: `direction C, home-390-first.png`
2. **The rust dot on the ring is half hidden** behind the photo's corner and looks faded, at both sizes. It reads as a mistake on the site's own mark. Screenshots: `direction C, home-390-first.png` and `direction C, home-1440-first.png`
3. **The soft green glow sits on top of words and fades them.** "Read the blog" on a phone measured 3.94 to 1 (the minimum is 4.5 to 1). "Print workshops in Laguna Beach" on desktop measured 4.17 to 1, and "Overprint Studio" above it is greyed. The automatic scan says "No violations" because it cannot see this. Draw the glow behind the words; one fix clears every case. The closing glow also sits in the middle of the "Twenty minutes" text and is cut off in a straight line above the footer; the style guide puts it on the join between two sections. Screenshots: `direction C, home-390-full-05.png`, `direction C, home-1440-full-01.png`, `direction C, home-390-full-02.png` and `direction C, home-1440-full-04.png`
4. **Client quotes are cut off on a phone.** The second and third quotes run off the right edge in the middle of a word ("This ap", "Emily N"). The style guide says one column on phones. Screenshot: `direction C, home-390-full-04.png`
5. **The editor video stills show the old Home page.** The honesty judge, word for word:
   > The editor video stills show the old Home page: "Hi, I'm Grant. Personal software and AI acceleration for small businesses.", "For the busywork you never signed up for." and "I build the systems that handle them, starting with sales follow-up you run by talking to your phone." That says one person and a follow-up app, on a page whose headline now says "two real people" and "website". The stills' alt text ("The Home page on a phone with the editor's bar at the bottom, before any change.") is no longer true either. The deck says these words are kept, so it is Grant's call, but a visitor sees the contradiction.

   The strip's last frame is also cut off at the right edge, and its yellow and purple are not the site's colors. Screenshots: `direction C, home-390-full-02.png` and `direction C, home-1440-full-02.png`
6. **The lower "Hi, I'm Grant. This is Anaise." section does not match the plan.** The honesty judge, word for word:
   > Honesty, small: the lower "Hi, I'm Grant. This is Anaise." section shows two separate portraits. The deck gives that section the one photo of both, and the spine says "One section with a photo of both". The portraits and their alt text are approved for the About page, so nothing is invented.

   Grant decides: approve the two portraits here, or go back to one photo of both (B's wide version is the best one). Screenshot: `direction C, home-390-full-05.png`
7. **The desktop photo is cropped badly.** The tall crop cuts the pier out, so the description read to screen-reader users ("a pier behind them") is not true on desktop, and Grant's face touches the left edge. Recrop it. Screenshot: `direction C, home-1440-first.png`
8. **Blog rows show more than the approved words cover.** The honesty judge, word for word:
   > The blog rows show each post's date and description as well as its title; the deck only says titles. The descriptions bring in "2025 speed data", "2025 and 2026 research" and "Wix vs Squarespace". These are the posts' own words, not a builder's.

   Grant decides whether the dates and descriptions stay. Screenshot: `direction C, home-390-full-05.png`
9. **Speed is not proven.** The photo is now the largest thing in the first screen, and the style guide's speed test still applies to it. No speed result was in what I was given. Run the test before shipping. Screenshot: `direction C, home-390-first.png`

## 7. What the judges disagreed on

All three ranked C first; two put A second and one put B second, which is why A and B tie. They split on three details: A's four-line desktop headline and B's boxed sample cards (one judge liked them, the design judge found they go against the style guide, and I checked the headline rule, so neither is taken), and C's two portraits lower down (two judges liked them, the honesty judge notes the plan asks for one photo of both, so Grant decides).

## 8. What the run did with this

Taken, in the pull request: all five additions in part 5, and fixes 1, 2, 3, 5, 7 and 9 in part 6. The note under the
before-and-after picture ("Corner Loaf is a made-up shop.") is new and is listed in the pull request for Grant to approve,
because a placeholder there would stop the live build.

Left for Grant to decide, and why:
- **Fix 4, the client quotes on a phone.** They are a row you swipe, as on the live site today. The cut-off card is the
  hint that there is more. Changing it to one column is a design change to a section whose words and layout were kept.
- **Fix 6, two portraits in the lower section.** The first screen already shows the photo of both, and a page should
  not show the same photo twice. The spine and the copy deck now say two portraits there.
- **Fix 8, dates and summaries on the blog rows.** They are the posts' own words, already on the Blog page.

## 9. Grant's decision (2026-12-20)

Grant chose direction A's layout and hero for Home instead of C: a photo of the two of us at the very top says nothing
about what we sell. So Home now has A's first screen (headline, words, the try-it button and the drawn phone of the
editor at work), A's section order and A's words, with C's introduction section ("Hi, I'm Grant. This is Anaise.", the two
portraits side by side and the link to About) in the place of A's own "two of us" section, after the two offers. The
drawn phone's text field is now a toy a visitor can type in. B's before-and-after picture stays on the Websites page
only, and Home's blog section has A's words (no "Read the blog" link). Everything outside Home stays as built for C.
