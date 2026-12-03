# The Faceless Channel Playbook

A complete, free, local system for running a YouTube channel of animated Shorts and long-form videos: how to choose and define the channel, how to make every film, and how to run it for the first 90 days. Everything here was built and used on a real channel. The examples come from that channel, an explainer channel that made one verified number per film physically felt. Your channel can be about anything; the system adapts.

**What you get**

- **A strategy method** in five stages (choose, define, build, operate, extend to long-form), with the scoring frameworks and decision rules filled in.
- **A production pipeline** that turns a small JavaScript drawing file into a frame-perfect MP4 with narration, music, captions and loudness checks. Cost per film: zero. Nothing is uploaded anywhere until you upload the video yourself.
- **Every tool**, with what it reads, what it writes and the guard each check exists for.
- **Templates** for films, sources, upload copy, the dashboard, the calendar and the weekly review.
- **The lessons**: every bug that shipped, and the rule that now prevents it.

**Dates matter.** YouTube's rules and numbers below were checked in November 2026. They change often. Re-check anything on YouTube's own Help pages before a decision depends on it.

---

## 1. The approach in one page

1. **Pick a promise, not a topic.** Viewers subscribe to what the next video will *feel* like. "Unusual facts" is a topic; "one real number per film, made physically felt" is a promise.
2. **Make every video distinct.** YouTube demonetises channels whose videos "look like they're made with a template". Keep a small fixed brand frame and change everything else per video: palette, scene, layout, motion.
3. **Earn trust visibly.** Record a source for every claim, correct the popular wrong version in the pinned comment, and say "about" for every estimate.
4. **Build a deterministic pipeline.** Every frame is a pure function of time, so a film renders identically every time, can be checked automatically, and costs nothing.
5. **Look at real frames.** Automatic checks catch timing and format. Only looking catches a label sitting on another label. Every visual defect in the reference channel's history was found by looking.
6. **Decide with your own data.** YouTube publishes no benchmarks for Shorts. Compare groups of at least 3 videos against your own channel's median, act on a film at 48 hours, keep its 7-day figure as the record, and change one variable at a time.
7. **Quality over streaks.** Never publish a video that failed a check to keep a schedule.

---

## 2. Stage A: choose the channel

### 2.1 Research what the platform pays for

Read YouTube's Help Center pages yourself; third-party blogs are directional at best. Label every claim as **Verified** (an official page), **Reported** (third party), **Inferred** (your reasoning) or **Hypothesis** (to be tested).

As checked in November 2026 (verify before relying on it):

| Tier | Requirement | Unlocks |
|---|---|---|
| Expanded YPP | 500 subscribers, 3 public uploads in 90 days, and 3,000 watch hours in 12 months **or** 3M Shorts views in 90 days | Memberships, Super Thanks, Shopping. No ad revenue. |
| Full YPP (new applicants from 1 Feb 2027) | 1,000 subscribers, and 8,000 public watch hours in 12 months **or** 20M Shorts views in 90 days | Ad revenue |
| Shorts ad share (every partner from 1 Feb 2027) | At least 10M qualified Shorts views in the last 90 days | Shorts ad revenue |

What that meant for planning:

- **Shorts views do not count toward watch hours.** Only long-form (and live) watch time does. 8,000 hours is about 120,000 long-form views a year at 4 minutes watched each, which is usually far easier than 20M Shorts views in 90 days.
- **Shorts ad income is small** per view and depends heavily on audience country. Do not make Shorts ads the business model. A realistic ladder: Expanded YPP features, then sponsorships, then your own products or licensing, then ads.
- **Passing the threshold is not acceptance.** Reviewers look at the channel as a whole.

### 2.2 Know the policy lines

- **Inauthentic content:** not allowed are videos that look template-made or mass-produced. Allowed: a shared intro or outro, if each video has a distinct storyline, focus or concept. With tools, "the final product must still demonstrate your creative vision". A deterministic template pipeline is exactly what reviewers look at closely, so variety is a requirement, not a nicety.
- **AI disclosure** is required for *realistic* synthetic content (a fake real event, place or person). Clearly non-realistic animation does not need it. Re-check the current guidance on synthetic voices.
- **Music:** partner music splits Shorts revenue with licensing and invites Content ID claims. Generated original music avoids both.

### 2.3 Score candidate concepts

Write 6 to 8 concepts, each as a promise. Score each 1 to 5 on these criteria (5 is always better, so competition and risk are scored inversely). Priority is the weighted sum divided by 5, out of 100.

| Criterion | Weight |
|---|---|
| Audience demand | 12 |
| Distinct identity possible | 12 |
| Series and repeat viewing | 12 |
| Monetization under the current rules | 12 |
| Competition (5 = open) | 10 |
| Production fit and cost | 10 |
| Potential audience size | 8 |
| Research reliability | 8 |
| Long-term topic supply | 8 |
| Policy and copyright safety | 8 |

Then run a **sensitivity check**: remove the production-fit weight and re-rank. If the winner only wins because it is easy for you to make, that is home-field bias.

In the reference project, "scale made visible" scored 88.0 against 67.6 for broad facts, and still led at 86.7 with production fit removed. The runner-up became the backup concept.

### 2.4 What the winners in faceless education share

A recognisable visual language, a narrow promise and a voice with a point of view. Broad "facts" Shorts are the most saturated space and the most exposed to the template crackdown.

---

## 3. Stage B: define the channel

### 3.1 Positioning

Fill in: *For [audience] who [need], [channel] [what each video does], using [what makes it trustworthy]. Most [competitors] [what they do]; we [the difference].*

State a one-line **core promise** and a short **tagline**. Write down the audience as a hypothesis and check it in Studio at week 4.

### 3.2 Name and handle

- The name must explain itself in a few words; on Shorts it is small text under the video.
- Check `youtube.com/@handle`. A 404 means no *public* channel, not that the handle is free: YouTube reserves some. Confirm in Studio when you create the channel, and keep two fallbacks ready.
- Search YouTube for namesakes. Reject names that collide with an established channel or brand in your market.
- Avoid underscores and periods in handles; they are hard to say aloud.

### 3.3 Brand system: a fixed frame, a changing world

| Fixed in every video | Changes in every video |
|---|---|
| A watermark mark, top-left, about 34% opacity | Palette, drawn from the subject |
| One signal colour, reserved for the single most important thing (the reference channel used orange only for the measured number) | The scene and its objects |
| Two typefaces: a display face for headlines, a monospace for numbers and labels | The layout family |
| The voice | The motion |

Define 3 or 4 **layout families** and never use the same one twice in a row. The reference channel used **Fill** (objects filling or tiling), **Ladder** (a zoom through ordered steps), **Compress** (a timeline squeezed into a day) and **Correct** (a split screen, wrong against right).

### 3.4 Tone of voice

- Plain words and short sentences. Let the facts carry the wonder.
- Banned: "insane", "mind-blowing", "you won't believe", "scientists are baffled".
- "About" for every estimate. Never hide uncertainty.
- One "you" moment per video, at the point where the idea lands.
- **One voice across all formats.** If you change voice, change Shorts and long-form together, for new videos only.

### 3.5 Pillars and series

Make **pillars** dimensions of your promise rather than subjects, so every video stays on-promise while subjects range freely. Give each a share of output and a growth role. Then name **series** with a fixed title format so viewers recognise them ("Fits Inside: ...").

Also write down **what you will not make**. The reference list: politics and geopolitics, health or financial advice, tragedies as spectacle, viral statistics with no primary source, realistic AI imagery of real people or events, and more than 25% of output from any one domain.

Rotate three things: the pillar, the subject domain (no domain more than twice in any 7 videos), and the layout family.

### 3.6 Story structure for a Short: Hook, Anchor, Climb, Feel, Turn

| Beat | Time (30 s film) | Job |
|---|---|---|
| Hook | 0 to 2 s | The question, already on screen on frame 0. No setup, no fade from black, and never the answer. |
| Anchor | 2 to 7 s | Something the viewer already knows |
| Climb | 7 to 20 s | Two or three steps, each more surprising |
| Feel | 20 to 26 s | The payoff image; the answer lands here or just after. **No narration.** |
| Turn | 26 to 30 s | A twist or caveat that eases back into frame 0, so the Short loops |

**Hook styles to rotate and test:** a question with stakes, the wrong version, an impossible comparison, a bare number that raises a question.

**Hold the answer back.** The first line opens a question; it does not close one. Frame 0 shows the gap (?? M, an empty timeline), never the answer. The answer is first spoken at about 40 to 75% of the runtime. A ladder opens on the question it answers, and the title asks rather than answers. Name the subject at once: what you hold back is the answer, not the topic.

**Never:** greetings, "did you know", "wait for it", or withholding the subject past 2 seconds.

**Length:** 25 to 40 s by default, 18 to 50 s allowed. Test the band in Phase 1, then lock a length per series.

**Narration density:** about 150 to 165 words a minute, so about 70 words for 30 s, leaving room for the silent Feel.

**On-screen text:** the key number or claim is on screen whenever it is spoken. Many viewers watch muted, so the picture must tell the story alone.

**Ending:** no spoken call to action. The pinned comment carries the source, the correction and one specific question ("What should we measure next?" invites comments; "like and subscribe" does not).

### 3.7 Cadence

| Period | Cadence | Rule |
|---|---|---|
| Pre-launch | Build 10 finished films first | Absorbs bad days |
| Weeks 1 to 4 | 7 a week, every day | Keep at least 5 ready, which at this cadence is five days of cover |
| Weeks 5 to 8 | 7 a week | Hold the cadence only if the buffer holds and there were no QC failures last week |
| Weeks 9 to 13 | 7 a week | More volume means a second film in a day, and only for a proven series with a buffer of 10 |

**Post every day, weekends included.** A Short has no tail: it is finished by about day 2, so a day without an upload earns almost nothing rather than passing its views on to the next day. The reference channel launched on weekdays only and its first Saturday and Sunday took 72 and 8 views, against 569, 928 and 612 on the posting days either side, which is about 40% of the week's reach given away. It moved to seven a week after the first week of data (2 December 2026).

Fewer than 5 a week leaves Phase 1 with too few data points to compare anything. More than one a day does not help (YouTube says frequency alone does not boost performance) and looks mass-produced.

**Quality still beats frequency.** The spread between films is far larger than the spread between schedules: on the same channel, in the same slot, one film took 913 views and another 251, a 3.6x gap driven by 20 points of stayed-to-watch. Seven slots a week are only worth having if the hooks hold. Leave a slot empty rather than fill it with a film that failed a check, and never trade a hook pass for a slot.

Test two publish windows, each for a block of films matched on size and on weekend exposure, and never change a time inside a block: a mid-block change voids the comparison. Read the result when the second block completes, then follow Studio's "When your viewers are on YouTube" chart.

### 3.8 How far ahead to work: plan a year, finish a few weeks

It is tempting to make a whole year of videos before launch. Don't. Finished videos lock in choices made before you have any data, yearly figures go stale, batch-making hundreds of films drifts toward the template look reviewers flag, and the platform's rules change under you. Work in layers instead:

| Layer | How far ahead |
|---|---|
| Topic inventory, researched and scored | A year or more |
| Calendar of themes and series | A quarter |
| Finished Shorts | About 4 weeks (the buffer rule) |
| Finished long-form | 1 to 2 videos |
| Emergency bank | About 10 evergreen Shorts with no dated figures, to fill a slot that a failed check or a correction leaves empty |

When a batch is made before a review that will pick winners, keep it **balanced across pillars**, then after the review **reorder it rather than remake it**: winners move earlier, the weakest slide later or into the bank. Once a series has proved itself, it is safe to batch it further ahead (8 to 12 weeks).

### 3.9 Passing the channel review

- Every video visually distinct; no two consecutive videos with the same structure.
- Sources in every description or pinned comment, and an About section stating your editorial process.
- No reuploads, third-party clips or partner music.
- A human presence: a real name in About, and replies to comments.
- The "altered or synthetic content" setting answered honestly.

---

## 4. Stage C: the production system

### 4.1 How a film is made

```mermaid
flowchart LR
  A[sources.md<br>verified claims] --> B[cues.json<br>script and timing]
  B --> C[film.src.js<br>renderAt t]
  C -->|tools/build.js| D[film.html]
  D -->|tools/stills.js| E[stills.jpg<br>LOOK]
  B -->|tools/vo.py| F[vo.wav + captions.srt]
  B -->|tools/score.js| G[score.wav]
  D -->|tools/render.js| H[master.mp4]
  F --> I[final MP4<br>checked]
  G --> I
  H --> I
```

1. **Research** every claim into `sources.md`.
2. **Script** it into `cues.json`: each line's start time, spoken text and caption.
3. **Draw** the film in `film.src.js`: one function, `renderAt(t)`, that paints the frame at time t.
4. **Build** `film.html` and **look** at stills while you work.
5. **Narrate**, **score** and **render**. The render captures every frame, encodes, mixes and checks.
6. **Look again** at frames decoded from the final file.
7. **Package**: title, description, pinned comment, cover, upload checklist. Then rebuild the upload page (`node tools/upload.js`) and copy every Studio field from it.

### 4.2 Why deterministic canvas animation

- **Free and local:** headless Chrome draws, ffmpeg encodes, Kokoro speaks. No subscriptions.
- **Frame-perfect:** frame 437 is always frame 437, so a fix can re-render only the frames it touches.
- **Original by construction:** no stock footage, no Content ID exposure.
- **Checkable:** the render proves the clock is stopped, every frame is distinct, and the file has exactly the declared frames, loudness and peak.

What it is weak at: live action, realistic animals and people, archival footage. Choose a concept that suits it, or accept a different pipeline.

### 4.3 Quality-control checklist (every film, before scheduling)

**Accuracy**
- [ ] Every on-screen and spoken number is in `sources.md` with a URL and the date checked.
- [ ] Estimates say "about" in both the voice and the text.
- [ ] Spoken = on-screen = title = description. Check all four.
- [ ] The popular wrong version is identified and corrected in the pinned comment.

**Picture**
- [ ] The render passed: exact resolution, frame count and duration, every frame distinct, no page errors.
- [ ] You looked at the contact sheet *and* frame 0 at full size.
- [ ] Frame 0 and the first line ask a question and give nothing away; the answer is first spoken at about 40 to 75% of the runtime.
- [ ] Readable content inside the safe area (Shorts: above y = 1500 and out of the right 15% below y = 900; long-form: out of the bottom 12% and the top-right corner).
- [ ] The type floor is met (Shorts: 40 px readable, 120 px main number; long-form: 36 px and 110 px).
- [ ] The layout family differs from the previous film's.

**Sound**
- [ ] About -14 LUFS, true peak at most -1 dBTP, no silent gap over 0.4 s (the render checks all three).
- [ ] The voice is clear over the music on laptop speakers.

**Packaging**
- [ ] Cover or thumbnail under 2 MB and readable at phone size.
- [ ] Title under about 60 characters, true, no clickbait.
- [ ] Captions attached, synthetic-content setting answered, exact publish time set.
- [ ] The upload page is rebuilt (`node tools/upload.js`) and every Studio field is copied from it, not retyped.

---

## 5. Stage D: operate for 90 days

### 5.1 Score every topic

| Criterion | Weight | A 5 looks like |
|---|---|---|
| Curiosity gap | 12 | The hook raises a question the viewer must resolve |
| Visual potential | 12 | The idea becomes one unforgettable image |
| Research reliability | 12 | Primary source, undisputed, computable |
| Surprise | 10 | Far from what people expect |
| Clarity | 10 | Understood in one sentence |
| Audience relevance | 8 | Touches daily life |
| Shareability | 8 | "Send this to someone" |
| Originality | 8 | No well-known Short already does it this way |
| Emotional impact | 6 | Awe, unease, delight |
| Replay potential | 6 | A dense payoff or a loop |
| Search or trend interest | 4 | People search for it |
| Production ease | 4 | Buildable in under 25 minutes |

**Gates:** approved at priority 70 or more **and** reliability 4 or 5; backlog at 60 to 69 or reliability 3; dropped otherwise. A weak source is never rescued by a better hook. `tools/topics.js` applies this to `ops/topics.csv`.

Build an inventory of about 1.5 times the films you need (13 weeks at 5 to 7 a week is 65 to 85 films, so about 120 topics), so you can drop a third at research without padding.

### 5.2 Verification rules (factual channels)

1. Every on-screen or spoken claim goes in `sources.md` with its URL and date checked.
2. Primary sources first: official statistics, peer-reviewed papers, agencies, filings. Encyclopaedias are a starting point only.
3. Compute what can be computed, and save the working.
4. Label each claim fact, estimate (spoken with "about") or disputed (never the central claim).
5. Record the popular wrong version and correct it in the pinned comment.
6. An inventory figure is a lead, not a licence. Re-verify it at the research stage.

### 5.3 Pipeline stages

`idea` > `research` > `approved` > `scripted` > `produced` > `qc-passed` > `scheduled` > `published` > `reviewed`. Track them in `ops/pipeline.csv`, one row per film, with the metrics and one line of learning. Act on a film at 48 hours (section 5.5) and keep its 7-day figure as the record.

### 5.4 The phases

**Pre-launch (1 to 2 weeks):** tooling, voice audition, 10-film buffer across all pillars and layout families, channel setup (`templates/ops/channel-setup.md`).

**Phase 1, weeks 1 to 4, discovery:** 7 films a week. Test one variable at a time across the first 28 films:

| Test | Arms | Read on |
|---|---|---|
| Pillar | each with at least 3 films | Subscribers per 1,000 views, viewed vs swiped |
| Hook style | the four styles | Viewed vs swiped, 3-second retention |
| Length | 20 to 25 s, 28 to 35 s, 40 to 50 s | Average % viewed |
| Publish time | two windows, a block of films each, matched on size and on weekend exposure | Views in the first 48 hours, read only once both blocks are complete |

Decision rules: no conclusion from one film; retire a hook style whose viewed-vs-swiped sits far below your median; if *every* pillar underperforms, fix execution (the first second) before questioning the concept.

**Phase 2, weeks 5 to 8, optimisation:** shift up to 60% of output to the top 2 pillars, keep the rest at 10% or more each, make a "part 2" of the best film, fix the biggest drop-off point, lock a length per series, reply to comments within 24 hours. A series survives if its median beats the channel median on 2 of 3 (viewed vs swiped, average % viewed, subscribers per 1,000 views); rework anything below median on all three after 4 films.

**Phase 3, weeks 9 to 13, scaling:** already a film a day, so more volume means a second film in a day, and only for a proven series with a buffer of 10. Increase volume only if the latest 10 films' median average % viewed has not fallen. Scale comes from repeating winners, not from more uploads.

### 5.5 Reading the analytics

| Metric | What it tells you | How to read it |
|---|---|---|
| Viewed vs swiped away | Did the first frame stop the scroll? | Low here but high % viewed: a good film behind a weak hook |
| Average % viewed | Did the story hold? | Over 100% means loops. Compare like lengths only. |
| Retention curve | Where viewers leave | Cliff at 0 to 3 s: the hook. Slide in the middle: the climb. Dip before the end: a late payoff. |
| Subscribers per 1,000 views | Did the *promise* land? | The key brand metric. High views, low subscribers: a one-off curiosity. |
| Shares per 1,000 views | Spread | The best virality signal |
| Returning viewers | Is an audience forming? | The long-run health metric |

**When to read a film.** Act at 48 hours. By then the Shorts feed has finished testing the film and its views have levelled off, so its hook and retention numbers are settled, and waiting a week only delays the fix. Expect a new channel's films to be tested on a few hundred views and to stop growing after about a day: the reference channel's first films landed between about 250 and 900 views and were finished by day 2. Keep the 7-day figure as the record, update the row only if the numbers moved, and change the hooks of queued films on the 48-hour signal.

Every Monday, fill one entry in `ops/weekly-review.md`: strongest topics, hooks that held, where viewers left, formats that converted, what looks repeatable (3 or more films agree), and what to stop, improve and test. Note confounders. Write "not enough data" when that is the honest answer.

---

## 6. Stage E: long-form

### 6.1 Why add it

Long-form watch time is the realistic route to ad revenue (see 2.1), and it builds returning viewers. Shorts stay the discovery engine. Long-form reuses your **research and code**, never your rendered Shorts: stitching Shorts together is the reused-content pattern reviewers reject.

### 6.2 Formats and structure

Start with two series, for example a **journey** (one theme, a ladder of 8 to 15 verified steps, building to one big comparison) and a **corrections** format (6 to 8 famous wrong claims: the claim, its origin, how the truth was measured, the caveat).

| Part | Time | Job |
|---|---|---|
| Cold open | 0:00 to 0:30 | The most striking image and claim, composed on frame 0. Promise what the viewer will feel by the end. No logo sting. |
| Chapters | to the last minute | One idea each, each with its own anchor, climb and a silent Feel beat of 5 to 10 s |
| The turn | last minute | The comparison that ties it together, the caveats in one place, one question |
| End screen | last 20 s | Two elements (best related video, subscribe). Keep the right half clear; keep the picture moving. |

**Length follows the content.** Do not pad to hit a number of minutes; a tight 7-minute video beats a padded 10-minute one.

### 6.3 Cadence and gates

| Phase | Output | Gate |
|---|---|---|
| L0: tools | A 60 s landscape test that passes every check | |
| L1: pilot | 2 videos, one per series, at least a week apart | Both published, 28-day numbers in |
| L2: rhythm | 1 every 2 weeks | Decision rules below |
| L3: scale | Up to 1 a week | Only if the Shorts cadence holds |

Space the pilots **at least a week apart**, even if both are finished: published a day apart, they share their first week of traffic and you cannot tell which one earned its numbers. Beyond that, the gap is set by how fast you can make them well; there is no magic interval. Time the 28-day review to land on a date you are already making decisions (for example the start of a Shorts phase).

**Never cut Shorts to make room.** If long-form would push Shorts below 5 a week or cause a QC failure, long-form waits.

### 6.4 Packaging

Long-form lives or dies on the click.
- **Title:** a promise, true, under 60 characters.
- **Thumbnail:** one image, at most 4 words, the key number in your signal colour. Test 2 to 3 variants with Studio's Test and compare where available.
- **Description:** two-sentence summary, chapter timestamps, every source in plain words, the related Shorts, 3 hashtags. Name only Shorts that will already be live on publish day; mention the rest as "coming" and update the line later.
- **Pinned comment:** the caveats, the popular wrong version, one question.

Connect the formats: once a long video is live, set it as the **related video** on every Short whose subject it covers (a Short's only clickable link), each on that Short's own publish day if it is not out yet. Point the previous long video's end screen at the new one. The long video's description lists those Shorts.

### 6.5 Metrics (pilot targets are hypotheses)

| Metric | Pilot target |
|---|---|
| Impressions click-through rate | at least 4% |
| Average percentage viewed | at least 35% |
| Retention at 30 s | at least 65% |
| Average view duration | at least 3.5 min |
| Watch hours | logged per video and as a running total |
| Subscribers per 1,000 views | compare with your Shorts median |

After the pilots: continue if at least one meets 2 of the first 3 targets; otherwise fix the cold open and the packaging before changing the format. Monthly, project 12-month watch hours from the trailing 90 days.

---

## 7. Setup

### 7.1 What you need

| Tool | Version used | Why |
|---|---|---|
| Node.js | 24 (24.11 here) | Runs every tool except narration |
| Google Chrome | current | Draws the frames (puppeteer-core drives your installed Chrome; no second browser download) |
| Python | 3.11 or later (3.14 here) | Narration only |
| Kokoro-82M (ONNX) | model v1.0 | Free, local text-to-speech |

ffmpeg and ffprobe come bundled with the npm packages; nothing is installed system-wide. `npm install` brings puppeteer-core 25, ffmpeg-static 5 and ffprobe-static 3. `requirements.txt` pins kokoro-onnx 0.4.7 and pulls numpy, soundfile and onnxruntime, which is the one large download in the Python half and the runtime the voice model actually executes on.

### 7.2 Install

```bash
# in the kit folder
npm install

# narration environment (Windows paths shown; on macOS/Linux use audio/venv/bin/python)
python -m venv audio/venv
audio/venv/Scripts/python -m pip install -r requirements.txt

# the Kokoro model files go in audio/ (about 350 MB):
#   kokoro-v1.0.onnx and voices-v1.0.bin
# from the kokoro-onnx project's "model-files-v1.0" release on GitHub (thewh1teagle/kokoro-onnx)
```

If Chrome is not at `C:/Program Files/Google/Chrome/Application/chrome.exe`, set `CHROME_PATH` to its location. If the model lives elsewhere, set `KOKORO_DIR`.

### 7.3 Folder layout

```
films/<slug>/         cues.json, film.src.js, film.html, sources.md, production.md,
                      vo.wav, score.wav, captions.srt, master.mp4, contact.jpg, frames/
final/<slug>.mp4      the upload (long-form: set "output" in cues.json, e.g. final/longform/<slug>.mp4)
brand/                brand.html and the rendered avatar, banner, watermark
fonts/                the two typefaces (SIL Open Font License)
ops/                  pipeline.csv, topics.csv, calendar.md, weekly-review.md,
                      upload.html (generated; never edited by hand)
tools/                the pipeline
audio/                the Kokoro model and the Python environment
```

### 7.4 First run: prove the pipeline

```bash
mkdir -p films/starter && cp templates/short/* films/starter/
node tools/build.js films/starter
node tools/stills.js films/starter 0 6 12 16 20 25.9        # opens nothing; writes films/starter/stills.jpg
audio/venv/Scripts/python tools/vo.py films/starter
node tools/score.js films/starter
node tools/render.js films/starter                          # writes final/starter-heartbeats.mp4
```

The render ends with `RENDER OK` and a line like `1080x1920 h264 High ... 780 frames 26.000000 s ... -14.4 LUFS TP -1.4 dBTP silent gaps 0`. Open `films/starter/contact.jpg` and look.

---

## 8. Making a Short

1. **Pick** the next approved topic from `ops/topics-ranked.md`, rotating pillar, domain and layout family.
2. **Research** into `films/<slug>/sources.md` (copy the template). Search every number; compute what you can.
3. **Script** `cues.json`:
   - `duration` x `fps` must be a whole number of frames.
   - Each line: `t` (start, seconds), `text` (spoken: numbers spelled out), optional `caption` (numerals).
   - About 70 words for 30 s. Leave the Feel beat silent.
4. **Draw** `film.src.js` (contract in section 11). Start from the starter or your previous film's *architecture*, never its composition.
5. **Build and look** as you go: `node tools/build.js films/<slug>` then `node tools/stills.js films/<slug> 0 3 8 13 19 25`.
6. **Narrate:** `audio/venv/Scripts/python tools/vo.py films/<slug>`. It fails if any line runs into the next cue: move the cue or cut words, never speed up the voice.
7. **Score:** `node tools/score.js films/<slug>` (set `score.root`, `score.mode`, `score.bpm` in `cues.json` to suit the mood).
8. **Render:** `node tools/render.js films/<slug>`. Then open `contact.jpg` and frame 0 from `frames/` at full size.
9. **Package** `production.md`: three hooks and the pick (and when the answer is first spoken), title, description, pinned comment, upload checklist with the exact publish time. Save frame 0 as the cover.
10. **Build the upload page:** `node tools/upload.js` rewrites `ops/upload.html`, a local page with one card per video, Shorts and long-form together, and a copy button for every Studio field, with the character counts against YouTube's limits. It is generated from every `production.md`, so fix the copy there and run it again. Never edit the page, and never retype a field into Studio.
11. **Log** the film in `ops/pipeline.csv` and its slot in `ops/calendar.md`.

---

## 9. Making a long-form video

1. Copy `templates/longform/` to `films/<slug>/`. Edit `script.py`: the title, the cold open, the chapters (each a list of lines with a `F` marker where the silent beat falls) and the outro.
2. `python films/<slug>/script.py` writes `cues.json`, `chapters.js` (every line's start time, per chapter) and a readable `script.md`.
3. Record once to measure the real takes:
   `audio/venv/Scripts/python tools/vo.py films/<slug> > films/<slug>/vo.log`, then `python tools/measure.py films/<slug>`, then run `script.py` again.
4. **Rebuild the narration on the final timing:** `audio/venv/Scripts/python tools/vo.py films/<slug>`. Any later change to `script.py` (even a longer silent beat) changes every later cue: rerun `vo.py` too, or the voice drifts ahead of the picture. `render.js` refuses narration whose length does not match the film.
5. Draw `film.src.js`, tying every visual change to the times in `chapters.js`, never to hand-typed seconds.
6. Build, look at stills from every chapter, score, render (about 4 to 5 frames a second: a 10-minute video is roughly an hour; run it overnight or in the background).
7. Thumbnail: `node tools/inline-fonts.js films/<slug>/thumb.html` then `node tools/thumb.js films/<slug>/thumb.html films/<slug>/thumb.jpg`.
8. Chapter timestamps for the description come from `chapters.js` (each chapter's start).
9. **Package and build the upload page:** write `production.md` as for a Short, with **End screen** and **Chapters** in the checklist in place of **Related video**, then run `node tools/upload.js`. A slug listed in `ops/longform-pipeline.csv` is packaged as long-form: it expects a thumbnail rather than a cover, and it takes its file name from the `output` path in `cues.json`.
10. **A local fix after the render** (a typo, an overlap): fix `film.src.js`, rebuild, then `node tools/patch.js films/<slug> 41.8-42.8,49.6-55.8` re-captures only those seconds, rebuilds the master and re-runs every check. Only a timing change needs a full re-render.

---

## 10. Tool reference

| Tool | Run | Reads | Writes | Guards |
|---|---|---|---|---|
| `build.js` | `node tools/build.js films/<slug>` | `cues.json`, `film.src.js`, `chapters.js` (optional) | `film.html` (fonts inlined) | `renderAt` exists; whole frame count; pure ASCII |
| `inline-fonts.js` | `node tools/inline-fonts.js <page.html>` | `fonts/*.ttf` | the page, with fonts embedded between `/*FONTS-BEGIN*/` and `/*FONTS-END*/` | ASCII output; markers present |
| `stills.js` | `node tools/stills.js films/<slug> 0 3 8 [--full]` | `film.html` | `stills.jpg` (and `still-<t>.png` with `--full`) | page errors fail the run |
| `vo.py` | `audio/venv/Scripts/python tools/vo.py films/<slug>` | `cues.json` (`voice`, `speed`, `lang`, `lines`) | `vo.wav` (exactly the film's length), `captions.srt` | fails if a line overruns the next cue or the end |
| `vo.py --audition` | `... tools/vo.py --audition "a line" out-dir` | | one WAV per candidate voice and blend | |
| `score.js` | `node tools/score.js films/<slug>` | `cues.json` (`duration`, `score`) | `score.wav`, 48 kHz stereo | exact length; no clipping |
| `render.js` | `node tools/render.js films/<slug> [--mux-only]` | `film.html`, `vo.wav`, `score.wav` | `master.mp4`, the final MP4, `contact.jpg`, `frames/` | clock stopped; captures not stale; every frame distinct; no page errors; narration length matches; exact size, codec, frames, duration; -14 LUFS; true peak at most -1 dBTP; no silent gap over 0.4 s |
| `patch.js` | `node tools/patch.js films/<slug> a-b[,c-d]` | current `film.html`, `master.mp4` | patched master, re-mixed and re-checked final | refuses if the frame count changed |
| `measure.py` | `python tools/measure.py films/<slug>` | `vo.log` | `durations.json` | |
| `thumb.js` | `node tools/thumb.js <thumb.html> <out.jpg>` | a 1280 x 720 canvas page | the JPEG | |
| `brand.js` | `node tools/brand.js` | `brand/brand.html` | avatar 800 x 800, banner 2560 x 1440, watermark 150 x 150 | YouTube's size limits |
| `topics.js` | `node tools/topics.js` | `ops/topics.csv` | priority and gate columns; `ops/topics-ranked.md` | weights sum to 100; scores 1 to 5 |
| `upload.js` | `node tools/upload.js [--check]` | every `films/<slug>/production.md`, both dashboards | `ops/upload.html`, the copy-button page for Studio, Shorts and long-form | every field present; title at most 100 and tags at most 500 characters; ASCII page; names any slot that has gone by and is still not marked published |

**Encoding:** H.264 High, level 4.2, yuv420p, bt709, CRF 16, 30 fps; AAC 192 kbps, 48 kHz stereo. The voice is mixed over the music with a sidechain duck (music about 10 dB under), then a gentle peak limiter, then two-pass loudness normalisation to -14 LUFS.

**`cues.json` fields:** `slug`, `title`, `global` (an upper-case JS name), `width`, `height`, `duration`, `fps`, `voice`, `speed`, `lang`, `lines`, `score`, and optionally `output` (the final MP4's path), `music` (a track file to use instead of the generated score; record its licence in `sources.md`), `musicGain`, `truePeak`.

---

## 11. The film contract (`film.src.js`)

`build.js` gives your code these globals: `W`, `H`, `DUR`, `FPS`, `NFRAMES`, `cv` (the canvas), `g` (its 2D context), `TAU`, `DISP` and `MONO` (font family names). You define:

- `renderAt(t)`: paints the whole frame for time `t` in seconds. Required.
- `setup()`: runs once after the fonts load. Build seeded textures, tables and offscreen canvases here. Optional.

Rules, each learned the hard way:

1. **Every pixel is a pure function of t.** No `Date`, no `Math.random()` inside `renderAt`, no state carried between frames. Seed randomness once (`rng(seed)`).
2. **Never freeze.** Keep something moving and offset the grain per frame; the render fails on duplicate frames.
3. **Frame 0 is fully composed, and it asks.** No fade from black: it is the cover and the first thing a swiping viewer sees. It shows the question, never the answer.
4. **Loop the Short:** the last frame eases back into frame 0. Use whole cycles per film for ambient motion (`wob(t, k, ph)`).
5. **Pure ASCII.** The fonts are subset to ASCII; anything else renders as a box. Use `\u00b7`-style escapes and write "SQ KM", not a superscript.
6. **Respect the safe area and the type floor** (section 4.3). Use a `fit()` helper that shrinks text to its width but never below the floor.
7. **Tie long-form visuals to `chapters.js` times**, so re-timed narration moves the picture with it.
8. **Two pieces of text never share a spot at the same time,** including during crossfades: fade one out completely before the next fades in.

Open `film.html` in Chrome to scrub it: space plays and pauses, arrows seek a second, comma and period step one frame. `film.html?t=12.5` opens paused on that moment.

---

## 12. Narration notes (Kokoro)

- **Audition** a few voices and blends with `vo.py --audition`, pick one by ear, and use it everywhere. A blend (for example `af_heart:0.6,bf_emma:0.4`) sounds like nobody else's channel while staying free and local.
- **Spell numbers out** in `text`; put numerals in `caption`.
- **Never speak scientific notation** ("ten to the sixty-seventh"); describe size another way ("a 68-digit number"). Speak years in full ("two thousand and three"). Give a long decimal its own short sentence.
- **Check awkward names** with the phonemizer, and respell in `text` only (for example, the "kh" in a name read as k + h). Keep the real spelling in `caption`.
- Do not narrate the on-screen text word for word. The type carries the numbers; the voice carries the meaning.

---

## 13. Lessons: what broke, and the rule that now prevents it

| What shipped broken | The rule now |
|---|---|
| A capture recorded 900 frames of live playback instead of the film | `renderFrame()` stops the clock; the render proves two captures a second apart are identical |
| A caller paused the film on load, and autoplay restarted it 260 ms later | `pause()` cancels the autoplay timer |
| The first frames rendered in a fallback font | Fonts are embedded and awaited before `ready()` |
| A glyph rendered as an empty box | Pure ASCII everywhere; the build refuses anything else |
| A frozen stretch nobody noticed | Every frame hashed; any duplicate fails the render |
| Lines collided and the last line was chopped mid-word | `vo.py` fails on any overrun |
| The voice ran up to 20 s ahead of the picture after the timing changed | The render refuses narration whose length does not match the film |
| Long silences made films feel unfinished | A music bed on every film; the render fails on any silence over 0.4 s |
| Loudness landed at -15 LUFS, or the encoded true peak went over -1 dBTP | A peak limiter before two-pass loudness normalisation; the render checks both |
| 13 GB of leftover PNG frames | Frames stream straight into ffmpeg; 12 samples are kept for looking |
| A 30-second length hard-coded in four places | Duration lives only in `cues.json` |
| 10 to 14 px labels nobody could read on a phone | A type floor |
| Every film had the same grammar: HUD strip, centred diagram, same lower third | Layout families, a per-film world, never the same family twice in a row |
| Labels overlapped other labels for whole chapters | Look at stills from every chapter; text never shares a spot, even mid-fade |
| A patch tool spliced only the first frame of each range | Test a new tool on a tiny case before trusting it on the real file |
| On Windows PowerShell, ffmpeg's banner on stderr became a terminating error | Never set `$ErrorActionPreference = "Stop"` around ffmpeg |
| Facts lived in chat history | A `sources.md` per film, written before the script |
| About half the viewers swiped away in the first two seconds; the Short whose first line settled its own claim dropped hardest, and the one that held its payoff back held best | The first line opens a question, frame 0 never shows the answer, and the answer is first spoken at about 40 to 75% of the runtime |
| Weekday-only posting left two dead days a week, and the views the missing day would have earned never arrived: a Short has no tail | Post every day, weekends included (section 3.7) |
| A film's numbers were read at 7 days, a week after they had actually settled, so its lesson reached the queue late | Act at 48 hours; the 7-day figure is the record, not the trigger |
| Studio fields were retyped from the production notes by hand, which is how a typo and a wrong publish time reach a live video | `upload.js` generates the copy page from `production.md`; fields are copied from it, never retyped, and the page is never edited |

---

## 14. Working with Claude Code (optional)

The kit includes `skill/SKILL.md`, a Claude Code skill that carries the production contract, and `CLAUDE.template.md` for your project's `CLAUDE.md`. To use them:

1. Put the kit in your project folder. Copy `skill/` to `.claude/skills/channel-film/` and fill in your channel's details at the top of `SKILL.md`.
2. Rename `CLAUDE.template.md` to `CLAUDE.md` and edit it.
3. Ask for a film by topic. The skill makes the assistant verify, script, draw, look at stills, narrate, score, render, look again and package, in that order.

Useful habits: approve topics and hooks yourself; keep upload and scheduling manual (Studio's scheduler is enough at this volume); ask for a patch, not a full re-render, for a local fix.

---

## 15. Adapting the kit

- **Another subject:** keep the method, rewrite the promise, pillars, series and "will not make" list. For non-factual channels (stories, comedy), replace the verification ritual with whatever makes your channel trustworthy, and keep everything else.
- **Another look:** change the palette constants and the mark in `brand/brand.html`. To change typefaces, put ASCII-subset TTFs in `fonts/` and edit the two file names in `tools/inline-fonts.js`. To make a subset from any Google Fonts TTF: `pip install fonttools`, then `pyftsubset Font.ttf --unicodes=U+0020-007E --output-file=Font-ascii.ttf`. The kit's two faces are Archivo (variable width and weight) and JetBrains Mono (variable weight), both from Google Fonts.
- **Another language:** set `lang` in `cues.json` (Kokoro has en-us, en-gb, es, fr-fr, hi, it, ja, pt-br, zh) and pick a matching voice. Fonts must cover the characters you draw: the bundled ones are ASCII only.
- **Another format:** set `width` and `height` in `cues.json`. 1080 x 1920 for Shorts, 1920 x 1080 for long-form; the tools read both.
- **Your own voice:** record lines as WAVs at the cue times, or replace `vo.wav` with a full take of exactly the film's length. The render's checks still apply.

---

## 16. Checklists

**Pre-launch**
- [ ] Concept scored and chosen; backup concept named.
- [ ] Positioning, promise, tagline, audience hypothesis written.
- [ ] Name chosen and handle confirmed in Studio.
- [ ] Brand rendered (`node tools/brand.js`); channel set up (`templates/ops/channel-setup.md`).
- [ ] Pillars, series, layout families and the "will not make" list written.
- [ ] Voice auditioned and locked.
- [ ] Topic inventory scored (`node tools/topics.js`).
- [ ] 10 films finished and QC-passed; calendar filled with exact dates and times.
- [ ] An emergency bank of evergreen films started (section 3.8).

**Every film:** section 4.3.

**Every Monday:** the weekly review (section 5.5), the buffer count, and next week's topics.
