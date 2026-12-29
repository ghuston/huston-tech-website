# Plan: the showcase film (made last in the run of 27 December 2026)

**Done.** The cut on the site is the one of 28 December (41 seconds); Grant kept it on 29 December, so it shows the
editor before the ask box became a conversation. How it is made now: docs/EDITING.md, "The showcase film"
(`npm run film`, `scripts/film/`).

Source: Grant's brief of 27 December, "THE VIDEO". It replaces both showcase videos on Home with one film of the real
editor, in two cuts. It is made after build 13 is ported here and to the two client sites, so no screen in it is out
of date. Kind: live-site change, its own pull request.

## What is made

- One story, two cuts: **wide** (1920 x 1080, for computers) and **tall** (1080 x 1920, for phones). 35 to 45
  seconds. Both cuts show a phone and a computer being used.
- It should feel like a product ad, not a tutorial: the logo at the start and the end, the site's green, its fonts
  and its serif accent line, few and big words, slow zooms onto the tap, a visible finger or cursor, cuts on the
  beat. No device frame: rounded corners and a soft shadow only.
- An original music track composed in code, kept as its own file.

## The story (Grant's, beat by beat)

1. The hook, inside the first three seconds: "Say it. Your website changes." An owner taps the microphone and says:
   "We're closing early this Saturday, and add a button under 'Try it now' that takes people to the demo."
2. The site says back what it understood, the owner taps once, and the closing time, the announcement and the new
   button appear.
3. Three fast beats: tap a headline and type; swap a photo from the camera roll; "Friday is New Year's Day. Are you
   closed?" and one tap on Yes.
4. On a computer, "Build it for me": used only if a real build has worked on the live site. Otherwise (the likely
   case in this run: the lane waits for Grant's set-up) a bigger ask that adds a section the site already has.
5. Publish, then "Live in minutes" and Undo.
6. The close: "A custom website for $750. Then change it as easily as sending a text.", small under it "plus
   hosting from $17 a month", the logo, and the button "Try editing this site".

Honest: it shows only what the real editor does. A prepared answer is used only where a real model gave that answer
to that exact request (the kept answers of the template's asks). Every ask in the film is listed under Needs Grant so
he can try each once on the live site.

## How it is made (`npm run showcase:record`, extended)

1. **Takes.** Playwright drives the real editor (the try-it demo for taps; the owner rig with the kept answers for
   asks) on a built site, on a phone-sized page and a computer-sized page, and records each take as a numbered
   picture sequence at 30 a second, with a log of every tap and key (time and place). Software rendering, fixed
   time, so two runs give the same pictures.
2. **The stage.** One local HTML page (`scripts/showcase/stage/`) draws a frame of the film for a given time and
   cut: the takes as pictures with rounded corners and a soft shadow, slow zooms toward the logged tap, the finger
   or the cursor travelling to each tap just before it lands, the big words in the site's own fonts and colors, the
   logo. It is a pure function of time: `frame(t, cut)`.
3. **The timeline** (`scripts/showcase/timeline.mjs`): the six beats as data, every cut placed on the music's beat
   grid (105 beats a minute: one beat is 0.5714 seconds). Changing the story is changing this file.
4. **Render.** Chrome photographs the stage frame by frame for each cut; ffmpeg joins them with the music into MP4
   (H.264, AAC) and WebM (VP9, Opus), plus a poster and one still a second for review. No new dependency: Chrome and
   ffmpeg from the system, as today.
5. **The music** (`scripts/showcase/music.mjs`): written in code, no download and no licence: warm, light and
   upbeat, 105 beats a minute, a soft kick, plucked notes, a rising pad and a clear last hit on the logo. Rendered to
   a WAV by the script, then mixed by ffmpeg to about -16 LUFS and kept as its own file
   (`scripts/film/music.m4a`). STATUS says how Grant swaps in another track: replace that one file (or pass
   `--music <file>`), run `npm run showcase:record`, and the cuts stay on the beat if the new track is 105 beats a
   minute; if not, set its tempo in the timeline.

## On the page (the `try-showcase` section)

- One player in place of the two-video row. A poster first; nothing of the film loads until the section is near the
  screen. It then plays without sound (browsers only autoplay with the sound off), so it makes sense silent: every
  line is in the picture. A clear **Sound on** button.
- A visitor who asks for less motion gets the poster and a **Play** button, never autoplay.
- The tall cut on a phone, the wide cut on a computer. MP4 and WebM.
- A text version of what it shows, for screen readers and anyone who would rather read (from the timeline's words).
- The button "Try editing this site" sits right under it (to `/?try-it`).
- The Lighthouse numbers hold: the poster is sized and light, the film is never in the first load.
- AGENTS.md's lines on the two videos, on "nothing of a video loads before its Play is pressed" and on autoplay are
  rewritten for the one film (Grant's brief changes them); the pull request lists that under Needs your eyes.

## Review as a film

One still a second from each cut, critiqued by the main session at the highest effort, at least three rounds: is
the hook inside three seconds; can every word be read on a phone at arm's length (letter height against the frame);
does each cut land on a beat; is the tap always visible before the change; is any screen out of date; does it make
sense with the sound off. Each round's findings and fixes are kept in the pull request.

## Checks

The showcase block's browser test (poster, lazy load, Sound on, reduced motion, the text version, the button under
it); Lighthouse on Home; the file sizes (each cut's MP4 under 6 MB, WebM under 5 MB, poster under 120 KB, unless the
review asks for more quality and says so); `npm run check`; the three reviews.
