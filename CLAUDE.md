# unMute website

The public site for unMute, Artium Academy's live performance series: Artium students and teachers perform one evening in one city, a new city each month or so. Live at https://artiumunmute.vercel.app (the old unmutelineup.vercel.app redirects there; printed QR codes use it), repo `abhijeetthakur-sys/unMuteLineUp`, deployed by Vercel on every push to `main`.

## How it's built

Plain static HTML, CSS and JS. No build step, no framework.

- `data.js` holds every edition and artist (`window.UNMUTE`). Almost every content change is an edit here.
- `site.js` holds shared helpers (`window.UM`): header, footer, artist cards, dates, photo URLs, the free-trial link.
- `site.css` holds the shared styles and tokens.
- Pages: `index.html` (home), `artists/`, `artist/?a=<slug>`, `edition/?e=<id>`, plus hand-made show pages `mumbai/dec-2026/` and `kolkata/jan-2027/`.
- Dates are in IST. An edition counts as past from the day after its date, and the site switches over by itself.

## Photos

Two kinds, kept apart: the **lineup photo** (before the show, only on the city's show page, e.g. mumbai/dec-2026) and the **website photos** (after the show, artist cards and pages). In a person's folder, a file named `lineup.jpg` is the lineup photo; `1`, `2`, `3` are the website photos. The show pages read their lineup from `data.js` (`lineupPhoto`, else `photos[0]`) and show initials when there is no photo. If data.js fails to load they keep the lineup written in their HTML. To add a performer to a show page, add them to data.js with the show's `ed`.

**The face is the subject.** Every crop on the site (cards, hover, hero, About panel, show-page tiles, mosaics) is positioned on the face. `tools/photos.py publish` finds the face in every photo (local and YouTube/Cloudinary) with `tools/faces.swift` (Apple Vision, compiled to tools/.bin/faces), caches results in `tools/focus.json`, and writes them to `window.UNMUTE.focus`; `photo()` in site.js returns `op`, the object-position to use. Always use `op` when adding a new crop.

A `hero.jpg` in a person's folder is a wide photo for the top of their page on desktop (`heroPhoto` in data.js); phones get their portrait `1.jpg` instead, because a wide frame crops to a soft sliver there. Without a `hero.jpg`, the first photo is used. Video frames have the Artium logo burned into both top corners: for heroes the corners are filled in with ffmpeg's `delogo` (rects x=40,y=24,w=370,h=158 and x=1510,y=20,w=370,h=158 on 1080p, which cover the logo positions in every city's videos) and the bottom 13% is cut off (captions).

Photos cut from the performance videos (done Nov 2026 for 15 artists in Mumbai 2025, Chennai and London, to replace YouTube thumbnails that had text on them): `yt-dlp` and `ffmpeg` are in ~/.local/bin. Download the video at 1080p, make a timestamped contact sheet (`fps=1/4`, tile), pick close-up moments by eye, then cut a 4:5 portrait around the performer (full height minus the bottom 13%, which is where the video's captions sit; keep clear of the corner logos) and drop it in the person's photos folder as 1.jpg, 2.jpg. The other artists still use YouTube auto-frames (`yt:id:n`), which have no text but show the corner logos.

Owner's routine: drop photos in `photos/<show>/<person>/`, double-click `Publish photos.command` (prints what is missing), then upload `img` + `data.js` to GitHub.

Each artist's `photos` list is in order: 1st is the card and page hero, 2nd is the hover flip. An entry can be:

- `cl:<cloudinary id>` cropped to the face
- `clw:<cloudinary id>` cropped smartly (duos, groups, wide shots)
- `yt:<video id>:<n>` a YouTube frame (1 to 3), or `0` for the official thumbnail
- `img/...` a local photo published by `tools/photos.py`
- any of these can end in ` @30%` to shift the crop sideways

Every shown artist now has a clean wide `hero.jpg` (Nov 2026). Desktop banners must be landscape with no logos or burned-in text; a raw video frame is never shown whole on desktop.

**No blurred or hazy photos** unless it's a deliberate artistic choice. Never fill a slot with a stand-in. The About panel shows only a photo the owner chose (`about.jpg` in the person's folder → `aboutPhoto`); without one, the panel is text only. YouTube auto-frames (`yt:id:1..3`) are random stills that crop soft, so treat them as temporary.

The Artists page, the home page artist teaser and the name roll only list people whose show is over and whose content has started going out (`released()` / `shown()` in site.js). An upcoming lineup is hidden on the site (edition page says "The lineup will be revealed on <date>, the day of the show") until the show day (`revealed()`; set `reveal: 'YYYY-MM-DD'` on an edition to change it). The QR postcard pages always show it. Editions with `tba: true` show "Date to be announced" and "Lineup coming soon". The home teaser leads with the most recent show. The home page has no "city is out" section; the owner rejected it.

New photos go into `photos/<edition>/<artist-slug>/` named 1, 2, 3 (group shots in `_group/`), then `python3 tools/photos.py publish` resizes them into `img/` and writes the block at the end of `data.js`. Local photos override the ones written in the artist's entry. `photos/` holds heavy originals and is not in git; `img/` is.

Edition banners use the group photo if there is one, then a mosaic of at least 3 lineup photos, then the edition number in big type.

## Artist stories, and the newsletter beside them

**The site is the person; the newsletter is the performance** (owner, 24 Dec 2026: neither gives away everything of the other, and they link to each other like a magazine: "read about this in ..."). Each artist can carry a `story` in data.js, written from their performer form (Drive: "unMute performers" folder, one JSON per person).

- On the site (evergreen, who they are): `facts` (At a glance: From, Learns, Learns with, At Artium since; no prep time or "singing since", owner 25 Dec 2026), the song with its `credits` (`from` film/album with year, `music`, `lyrics` or `writers`, `voice`; the page adds "Arrangement: Artium, for unMute") and `meaning` (why this song), the family album (`albumPhotos` + one note per photo in `story.album`, notes under the photo, never on it; shown inside the photo section, see below), where it started (`origin`, `first`, `turning`, `training`, `milestones`, `signature`, `also`, `listens`, `offstage`), on teaching (`teaching`, `learnt`) and `advice` (yellow band).
- In their unMute Live newsletter (the story of one song): `hardest`, `teacherSaid`, `audience`, `practice`, the night (`before`, `moment`, `came`, `said`), `family`, `thanks`, teachers on their learners (`alongside`, `watching`), plus what only the newsletter has: the night's photos and video, teachers' voices, how the arrangement was made. **These fields are not in data.js** (25 Dec 2026: all three repos are public on GitHub and data.js is served, so the families' unapproved words were readable). They live in `private/newsletter-fields.json`, keyed by slug, which git and Vercel both ignore; the owner keeps a copy in Google Drive ("unMute S02 newsletter drafts"). data.js keeps only `story.nl`, the list of newsletter sections a person has (`the-song`, `the-practice`, `the-night`, `family`, `teachers`, `thanks`), which drives the page's contents card and link line. Older commits (before 25 Dec 2026) still hold the fields in git history.
- The bridge: "The night" band on the artist page shows one editor's line, `story.hook` (the set-up, never the payoff), and a contents list of their story; the song section ends in one cross-reference line. Before the newsletter is out (no `ep`, or `out` not reached) they read "out with the performance video"; once `ep` is set they link straight to its sections.
- Anchors both sides keep: the newsletter needs `#the-song #the-practice #the-night #family #thanks #teachers`; the site has `#at-a-glance #the-song #album #where-it-started #the-night #on-teaching #advice` (link from a newsletter as artiumunmute.vercel.app/artist/?a=<slug>#album). The newsletter links back the same way ("See Ian at two, already dancing, in his family album").

Page layout (owner, 25 Dec 2026: keep the spacing tight, photos together, posts highlighted): all photos sit in one "on and off stage" section (`#photos`) as a sideways strip with previous/next buttons (owner, 25 Dec 2026; buttons hide when everything fits), each photo with a small source label (unMute <city>, <date> / Family album / Artium Originals) and its note under it. "Where it started" is a timeline (pink small-caps labels, larger text) beside a white "<First>, in brief" card (lists, chips for songs and artists); the Night band's right side is a newsletter preview card ("unMute Live newsletter", Coming soon / Out now chip, numbered contents, "Date to be announced" until `out` is set) so it reads as the newsletter, not part of the page (owner, 25 Dec 2026: headings and text looked the same, and the sidebar was unclear). The newsletter and Instagram/YouTube posts have their own highlighted section (`#posts`, brand gradient; the newsletter is a wide feature card), right after the Night band.

Copy standard (owner, 25 Dec 2026: "top notch, not AI slop, non compromising"): plain, specific sentences from the form's facts; no triads, no "with nowhere to hide"-style flourishes, no claims beyond what the form says. Narrative fields (`origin`, `first`, `turning`, `training`, hooks, captions) are third person and avoid pronouns where the form doesn't give them; a performer's own words go in quotation marks. Drop a `meaning` that doesn't actually say why the song (Radnyee, Anay). Cross-reference lines read "<what>: in <First>’s full story, out soon." and the contents list ends "The full story will be out soon." (owner, 25 Dec 2026: no Season 02 story or video is out yet, so never imply one is). With `out` set it gives the date.

Season 02 Mumbai rollout order (owner, 25 Dec 2026; dates still being worked out, so don't set `out` from the pilot calendar): Apeksha, Radnyee, Anvita, Anay, Sarah, Rachel, Aadya, Ian, Kaustubh. Each song gets a coming-soon clip, a date reveal, a "releasing tomorrow" post, the song, a second cut with a testimonial, then a video and photo carousel. Newsletter track numbers follow this order. The Season 02 newsletter design is set by the mockup of Aadya's issue (Track 07): see "Season 02 newsletters" below.

Album photos go in `photos/<show>/<person>/album/1.jpg, 2.jpg...` in page order; `tools/photos.py publish` writes them to `img/<show>/album/` and sets `albumPhotos`. Every performer form says they see the written version before it is published: `node tools/approvals.js . <folder>` writes one message per performer with everything their page says (the owner keeps them in ../output/unmute-approvals/<show>/); the newsletter text goes to them separately.

## Season 02 newsletters (unMute Live), and release day

Design (owner-approved mockup, 25 Dec 2026, Aadya's issue): `drafts/` in the artium-newsletters folder holds `aadya-dil-mein-jagi-dhadkan.html` (the newsletter), `.hook.html` (the short email that is actually sent) and `img/`. It is not in git (the repo is public); copy it from the owner's Google Drive folder "unMute S02 newsletter drafts". Same identity as this site: ink #16120F, paper #F2F0EB, yellow #EBE23F, pink #E00073, Archivo wide caps; email-safe tables, 640 px (hook 600 px).

Newsletter order: cover ("Track NN of 09", title, a photo with a YouTube-style play button baked in, red "Watch on YouTube" button) / credits / standfirst / 01 The song / 02 The practice (routine panel, the teacher's line as a pull quote) / "Before you press play: what the video won't show you" / 03 The night (dark band, the performer's own words from the form, ending "Watch to find out") / 04 The room / Teacher's note (the teacher on the learner, not on the performance; collected from the teacher) / thank-yous / From my desk (Abhijeet's note, signed Head of Talent Development, ends "unMute does not wait for an artist to be famous…") / shoot photos, plain, no labels / "Meet <First>" gradient card linking to the artist page with UTM tags / tracklist / What is unMute / footer with The Stage. Family-album photos stay on the site only. Tracklist states: released rows plain with an outlined Watch button linking to YouTube, the current one a dark row with a red bar and red "Now playing" pill, later ones greyed with dashed "Unlocks next" / "Locked" tags (the owner rejected pastel yellow for released rows). The hook mail: "Season 02" masthead with a nine-segment progress bar (red = this track), cover, title, two lines, the performer's own words, "Read <First>'s story" + Watch on YouTube, then a yellow "New season, new look" block.

Copy (owner, repeatedly): editorial, warm, human, never AI-sounding; every fact from the form (`private/newsletter-fields.json`, or the form itself in Drive: "unMute performers" folder, one Google Doc per person); no triads, no invented detail (timings, feelings, motives), no cutesy headings.

Release day, when a song's video is out (works from any laptop with both repos cloned and `drafts/` + `private/` copied from Drive):
1. Copy that performer's newsletter from the Aadya template (or finish the draft). Fill in: the YouTube link (cover, buttons, "Watch to find out", the Now playing row), the earlier tracks' YouTube links, the tracklist states, the teacher's note (must be collected first) and the performer's words from `private/newsletter-fields.json`. Remove the mockup banner and every yellow "To collect" box.
2. Images: move the issue's images to `img/<ep>/` in artium-newsletters and point the page at `https://artium-newsletters.vercel.app/img/<ep>/...`. Other photos load from artiumunmute.vercel.app/img/.
3. Save as `<ep>.html` at the artium-newsletters root (e.g. `unmute-mumbai-s02-aadya`), with the hook mail beside it in `output/<ep>/`. Every family sees the text before it goes out (the form promises this).
4. Push artium-newsletters (owner approves): live at artium-newsletters.vercel.app/<ep>.
5. Here: set `ep: '<ep>'` and `out: 'YYYY-MM-DD'` on the artist in data.js; the page's newsletter card turns "Out now" and links into the sections. Add the newsletter to their `posts`. Push.
6. The Stage: the seven edits in the artium-stage repo (see the owner's notes on Stage activation).
7. The owner sends the hook mail.

Rollout order and track numbers: Apeksha 01, Radnyee 02, Anvita 03, Anay 04, Sarah 05, Rachel 06, Aadya 07, Ian 08, Kaustubh 09.

## Sharing
- Songs: `UMShare.open({ kind: 'song', ... })` draws the song card (cover or a still framed on its own blur, title, artist, where to listen). The artist page puts a Share button on each song in the YouTube block (stage shots, then the video's frames, never the titled thumbnail `yt:id:0`). `UMShare.originals(release)` builds an Artium Originals release in its own Label look (velvet, fine diagonal lines, a blue-to-magenta band behind the square cover, the platforms' real marks in badges, no date); talent-at-artium.vercel.app/originals loads share.js from this site, so a change here changes the Originals share card too. Its song links (`/originals/s/<id>/`) come from `tools/song-links.py` in that repo.

- Artist pages (past shows) have a gradient "Share <first>'s page" button on the banner. It opens `share.js`: a story (9:16) or post (1:1) image made in the browser, in the dark Poster or Card look, colour or black and white (the owner rejected a colourful version as cheap). The tag is "<City> <year> | S0n". `artist/?a=<slug>#share` opens it directly.
- Motion video: the share sheet's "Still image / Motion video" switch (only where the browser has WebCodecs `VideoEncoder`) makes an 8-second H.264 MP4 of the same card (30 fps; 25 fps when it plays footage, to match the clips), drawn frame by frame at full size and packed by `vendor/mp4-muxer.js` (loaded only then). The looks read the clock `T` through `at()`, `inn()`, `lineIn()` and `drift()`; `T = null` draws the still, and the video's last frame is the still. Owner approved the motion samples on 19 Dec 2026. GIF was ruled out (banding, size).
- Footage in the song card: the motion video of an unMute song card plays the performance itself in the square (faded grade; the Black & white switch makes it grey). Clips are `clips/<youtube-id>.mp4`, 30.5 s (22 Dec 2026: was 8.5 s, which made the Instagram story only 8 s; the owner wanted it long, for artist, performance and Originals cards alike. Every motion video is now 30 s, `DUR` in share.js. A card with no footage runs through its photos instead: the chosen photo, up to four others, the chosen photo again as the last frame, each fading into the next; a card with one photo, like an Originals cover, gets the slow push), 900x900, 25 fps, encoded at CRF 27 (vertical clips 29) to keep 30 s clips near 3 MB and 4 MB each, cut by `python3 tools/clips.py` from the middle of each published video (top 87% only, so no captions or corner logos; `tools/clips.json` moves a start). Run it after a new video goes out and check `clips/_sheet.jpg`. A song without a clip keeps the still. Owner asked for this on 19 Dec 2026. Keep clips at 25 fps: every source is 25 or 50 fps, and 30 fps repeats a frame in six, which Instagram showed as a stutter (fixed 19 Dec 2026). Making the MP4 (22 Dec 2026, owner: it took far too long): the clip is decoded once from start to end with WebCodecs (`clipReader` in share.js, demuxed by `vendor/mp4box.all.min.js`), the same frames as before; seeking a `<video>` to every frame waited up to 150 ms a frame and took about 2 minutes for 30 s. The encoder asks for the hardware encoder first (same bitrate). Measured in Safari on the owner's Intel Mac: performance card 117 s before, 44 s after; artist card about 20 s. The video is also made in the background as soon as the sheet opens, for the settings on screen (22 Dec 2026, owner chose this over a bigger redraw-only-what-moves rewrite): by the time someone taps Motion video it is often ready. A change of look, size, colour or photo restarts it; the last three finished videos are kept, so going back is instant; a background failure stays silent until they ask for the video. Size (22 Dec 2026, owner: on the phone Share did nothing): the encoder runs at 6 Mbps for a story and 5 for a post, so a 30 s video is about 20 MB; at 12 Mbps a story was about 45 MB and phones' share sheets refused it without a word. The clips are only 0.7 to 1.6 Mbps and Instagram re-encodes to about 3.5, so a higher bitrate adds nothing visible. A refused share (anything but the person closing it) now downloads the file instead, sends the next share without the caption text, and is logged as `share failed: <error> (<MB> video)`; two shares at once are blocked. Where VideoDecoder is missing, or decoding fails part way, it falls back to seeking (`seekTo`), which seeks each clip to the middle of a frame and waits for it to be shown.
- Song card text (both looks): a yellow "Live at unMute <City>" pill with a red dot that breathes in motion, the title, the artist, then a white "Watch the performance on YouTube" button with the YouTube mark. The Poster look (`songPoster`) is full bleed with the same text block at the bottom; owner asked for this on 19 Dec 2026.
- Vertical clips: the Poster look plays `clips/v/<youtube-id>.mp4` (1080x1920) full bleed. `python3 tools/clips.py --vertical` cuts them from the 4K source: it finds camera cuts (ffmpeg scene detection) and faces (`tools/facebox.swift`, compiled to tools/.bin/facebox), holds one crop per shot or pans smoothly when the singer moves, and writes `clips/_vsheet.jpg` to check by eye. Duets and videos that are only 1080p on YouTube are skipped (a duet would cut a singer off; 1080p would be upscaled and soft), so their Poster keeps the still. Plain `python3 tools/clips.py` makes both kinds for anything missing.
- Artium logo: every share card and video carries the white Artium Academy logo with its tagline (`img/brand/artium-academy.svg`, from the owner's Cloudinary file), bottom right, small and level with the link line (never touching the rule above); on the Card post it sits top right of the text column. Owner asked for this on 19 Dec 2026. The link reads "Know more: <link>" (`linkLine()`).
- Share links are `artiumunmute.vercel.app/a/<slug>/`: static pages written by `tools/links.py` (run by `photos.py publish`; needs node) with the artist's preview photo (`img/og/<slug>.jpg`, 1200x630, no text). They redirect to the artist page. Only past shows get one, so an upcoming lineup stays secret. Upload the `a` folder with `img` and `data.js`.
- Logging: share-card events and share-link visits post to the form's Apps Script, which writes them to a "Shares" tab (`logShare` in `tools/form-backend.gs`). Visits name the app they came from in "Came from" (`VIA` in tools/links.py: in-app browser, referrer, link tags); phones never say which app an artist shared to. It is on (`LOG_SHARES = true` in site.js; the script with `logShare` was deployed 19 Dec 2026). If it is ever switched off, run `python3 tools/links.py` afterwards so the share-link pages match.
- Episode numbers go in `episode` on the artist. `ep` is their newsletter page name.

## Taste and copy (the owner's standing preferences)

- Premium and human, like applemusichall.com. Never generic or "AI-looking".
- Copy is plain and specific. No hype, no clichés. The owner rejects anything cheesy.
- Font is Archivo (variable width). Bold, wide caps for display. Nothing quirky.
- The unMute logo is the hero: big on load, flies to the top left on scroll. Its mic bars move up and down.
- Artist pages follow the Apple Music Hall structure with a Charli XCX-style About panel. The hero is not full screen, so people know to scroll.
- Artist photos are black and white, colour on hover.
- No sub-text under upcoming city names.

## Working rules

- The owner commits and pushes. Give them exact steps; don't push for them.
- Check every script with `node --check` after editing, and check new image URLs load.
- Internal files (`*.md`, `tools/`, `photos/`, `hub-old.html`, `demo.html`) are kept off the live site by `.vercelignore`.
- The performer form is live at `form/` (custom page, posts to the Apps Script in `tools/form-backend.gs`, which writes to a Google Sheet + per-performer Drive folder with PDF). Questions are defined once in `tools/form_spec.py` (each can carry a parent's wording in `p`, used when a parent fills it in with a young learner); running it regenerates `form/spec.js` and `tools/form-preview.html`. `artist-form.md` explains it.
- Wording: "learner", never "student". ATDP can be named where it is true of the artist (the owner, 24 Dec 2026: keep a performer's thanks to their ATDP mentors; the page links ATDP learners and mentors itself). Arrangements are by Artium (Akshay and team), not the performer.
- Lineup cards show a designation ("Vocalist & Artium Learner"), never the song. It comes from `desig()` in site.js; set `desig` on an artist to override.
- Artist posts (Instagram/YouTube) go in each artist's `posts`; see the notes at the top of data.js. On the artist page they sit with the newsletter card in the highlighted `#posts` section; photos have their own strip. `photo-prompts.md` has AI photo prompts.

## Open questions for the owner

- Mumbai 2025 date and venue (dashboard says Blue Frog; the newsletter says The Artium Stage)
- Ananya S G, or Ananya Godavarty as on the dashboard?
- Bangalore 2025 and Chennai 2026 venue and date come only from the dashboard
- Show London as "London" or "Southall"?
- Rajat Nigam (London) has no photo or video yet
