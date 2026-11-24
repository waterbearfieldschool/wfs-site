// Every Field Day, chronological — built from the markdown files in
// src/sessions/, one file per day.
//
// The markdown file is the single source of truth for a Field Day: its date,
// time, place, project, materials and capacity all live in its front matter.
// workshops.js supplies only CATEGORY defaults (colour, stock image, the shared
// blurb, who-it's-for, what to bring), which a session may override.
//
// Adding a Field Day is therefore: copy a file in src/sessions/, edit the front
// matter. `wfs-sync-caps` pushes the capacity to the database; deploy.sh runs it.
//
// Two things deliberately do NOT gate a session out of this list:
//   * `draft: true`  — holds back the write-up page, not the scheduled day. A
//     future Field Day has no recap yet and must still appear on the schedule.
//   * `happened`     — only decides whether it shows in the Journal.
//
// `proposed: true` marks a workshop that is still being planned: it renders a
// shareable page and appears under its month as "Date TBA", but is not
// registerable and never appears in the Journal.
//
// The date comes from the FILENAME, not the `date:` front-matter field: YAML
// parses an unquoted date into a Date object, which then drifts by timezone.
// The filename is unambiguous, and it is also what names the photo folder.
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const workshops = require("./workshops.js");

const DIR = path.join(__dirname, "..", "sessions");
const bySlug = Object.fromEntries(workshops.map((w) => [w.slug, w]));

// Exported as a FUNCTION, not an array. Eleventy calls a data-file function on
// every build, so adding or editing a session file shows up on the dev server
// immediately. As a plain array this module was require-cached, the directory
// was read exactly once, and a new session simply did not appear until the
// server was restarted — which cost real time twice before this changed.
module.exports = () => fs
  .readdirSync(DIR)
  .filter((f) => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(f))
  .map((file) => {
    const fm = matter.read(path.join(DIR, file)).data;
    const date = file.slice(0, 10);
    const w = bySlug[fm.workshop];
    if (!w) {
      throw new Error(
        `src/sessions/${file}: workshop "${fm.workshop}" is not in workshops.js`
      );
    }

    const project = fm.project || w.title;
    const about = fm.about || w.about;
    const img = fm.img || w.img;

    return {
      // The session KEY: the filename stem, e.g. "2026-11-06-farmtryout". Unique
      // per event even when two events share a date, stable across renames of
      // the title, and the same string the database keys session_caps.key and
      // rsvps.session_key on. Snipcart item ids are built from it too.
      key: file.replace(/\.md$/, ""),
      slug: w.slug,
      category: w.title,
      short: w.short || w.title,
      topic: w.title,
      color: w.color,
      img: img,
      // optional CSS object-position for cropped views of img, e.g. "70% 50%"
      imgPos: fm.imgPos || w.imgPos || null,
      ogImg:
        "/v6img/og/" +
        img.split("/").pop().replace(/\.[^.]+$/, "") +
        ".jpg",
      date: date,
      day: fm.day,
      time: fm.time,
      place: fm.place,
      freeOnly: fm.freeOnly || false,
      project: fm.project || null,
      title: project,
      about: about,
      // a series card speaks for the whole run, so it takes the workshop's
      // blurb, not one date's own `about`
      cardBlurb: (!w.series && fm.about && fm.about[0]) || w.blurb,
      // what this particular date of a series is about, e.g. "Winter Planting
      // & Trail Hike" on a Winter Farm Day; shown on the date and the card
      focus: fm.focus || null,
      // a series' own line for the homepage card, e.g. {label: "November
      // focus: Mesh Radio.", text: "..."}
      cardFocus: w.cardFocus || null,
      forWhom: fm.forWhom || w.forWhom,
      bring: fm.bring || w.bring,
      // confirmation-email-only text (scripts/wfs-confirm): a shorter "who it's for"
      // and a per-workshop note; both optional
      emailWho: fm.emailWho || w.emailWho || null,
      emailNote: fm.emailNote || w.emailNote || null,
      location: fm.location || w.location,
      locationNote: fm.locationNote || w.locationNote,
      // value stored in the rsvps.session column, and matched against
      // session_caps.label — wfs-check refuses a deploy if the two drift
      label: `${fm.day} — ${project}`,
      materials: fm.materials || null,
      // capacity lives in the database because register() enforces it under a
      // row lock; this is the authored value that wfs-sync-caps pushes there
      // default 8: events of 10+ people need special permission at the farm (Oct 2026); 8 leaves room for hosts
      capacity: fm.capacity == null ? 8 : fm.capacity,
      minToRun: fm.minToRun == null ? 3 : fm.minToRun,
      // A workshop that is being planned: it has a page you can share and a
      // month it is aimed at, but no confirmed date and no registration. It
      // gets no session_caps row, so register() would refuse it anyway — but
      // nothing offers to register in the first place.
      proposed: !!fm.proposed,
      // set when the category is a series (see workshops.js): the schedule
      // shows one card for the run, on its last date, linking to series.path
      series: w.series || null,
      // tie-break for sessions on the same date (see the sort below)
      order: w.order == null ? 50 : w.order,
      // display name for the kit, from materials.label:
      //   "a toolbox" -> "Toolbox", "solar panel + motor kit" -> "Solar panel + motor kit"
      kitName: fm.materials
        ? (function (l) {
            var s2 = l.replace(/^(a|an|the)\s+/i, "");
            return s2.charAt(0).toUpperCase() + s2.slice(1);
          })(fm.materials.label)
        : null,
      // short forms, for cart lines where the full title wraps:
      //   day     "Thu · Aug 20"      ->  dayShort "Aug 20"
      //   title   "Build a Toolbox"   ->  cartName "Toolbox · Aug 20"
      dayShort: fm.day.replace(/^[^·]*·\s*/, ""),
      // month heading for the schedule list, e.g. "August" or "January 2027".
      // The year is only shown when it isn't the current one.
      month: (function (iso) {
        const d = new Date(iso + "T12:00:00");
        const name = d.toLocaleString("en-US", { month: "long" });
        return d.getFullYear() === new Date().getFullYear()
          ? name
          : `${name} ${d.getFullYear()}`;
      })(date),
      cartName: `${fm.shortTitle || w.cartShort || w.short || w.title} · ${fm.day.replace(/^[^·]*·\s*/, "")}`,
      // shareable registration page for this specific day
      path: `/w/${w.slug}/${date}/`,
      // the write-up page for this day
      recapPath: `/s/${file.replace(/\.md$/, "")}/`,
      // Whether the day has been and gone, as of the BUILD. Pages that use this
      // correct it against the visitor's clock, because a static build only
      // knows the date it was built on.
      isPast: date < (function () {
        const n = new Date();
        return n.getFullYear() + "-" +
          String(n.getMonth() + 1).padStart(2, "0") + "-" +
          String(n.getDate()).padStart(2, "0");
      })(),
    };
  })
  // by date; on the same date, by the workshop's `order` (lower first, e.g.
  // Winter Farm before Resilient Design), then by key
  .sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 :
    (a.order - b.order) || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
  // mark the last date of each series, which carries the series' one card
  .map((s, i, all) => {
    s.seriesLast = !!s.series &&
      !all.slice(i + 1).some((t) => t.series && t.slug === s.slug);
    return s;
  });
