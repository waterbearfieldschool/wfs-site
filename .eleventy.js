const fs = require("fs");

module.exports = function(eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/favicon.ico": "favicon.ico" });
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  // short, shareable link to the printable waiver
  eleventyConfig.addPassthroughCopy({ "src/assets/docs/waiver.pdf": "waiver.pdf" });
  eleventyConfig.addPassthroughCopy({ "src/history": "history" });
  eleventyConfig.addPassthroughCopy({ "src/v6img": "v6img" }); // frozen backup of old homepage

  // Exclude draft pages from build output entirely
  eleventyConfig.addGlobalData("eleventyComputed", {
    permalink: (data) => {
      if (data.draft) return false;
      return data.permalink;
    },
    eleventyExcludeFromCollections: (data) => {
      if (data.draft) return true;
      return data.eleventyExcludeFromCollections;
    }
  });

  // Every Field Day, newest first — the Field Day half of the homepage Journal.
  //
  // Deliberately NOT filtered by date here. A static build only knows the date
  // it was built on, so a day that passes before the next deploy would be stuck
  // in Upcoming and missing from Recent. Instead every session is rendered and
  // the ones that have not happened yet are marked hidden at build time; the
  // page then re-decides against the visitor's own clock. Correct without
  // JavaScript, and correct without a rebuild.
  eleventyConfig.addCollection("pastSessions", (api) =>
    api
      .getFilteredByTag("session")
      // a proposed workshop has a placeholder date; it must never drift into
      // the Journal just because that date went by
      .filter((item) => !item.data.proposed)
      // a day can be kept out of the Journal without being deleted:
      // `hideFromRecent: true` in its front matter. The file, its page and its
      // place on the category listing all stay put.
      .filter((item) => !item.data.hideFromRecent)
      .sort((a, b) => b.date - a.date)
  );

  // The homepage Journal: Field Day write-ups plus posts from src/journal/
  // (project progress, one-off write-ups), newest first. A journal post shows
  // up here unless it sets `hideFromRecent: true` — the same flag a session
  // uses — so older Field Notes posts can stay on /journal/ without crowding
  // the homepage.
  eleventyConfig.addCollection("journalFeed", (api) => {
    const days = api
      .getFilteredByTag("session")
      .filter((item) => !item.data.proposed)
      .filter((item) => !item.data.hideFromRecent);
    const posts = api
      .getFilteredByTag("journal")
      .filter((item) => !item.data.hideFromRecent);
    return days.concat(posts).sort((a, b) => b.date - a.date);
  });

  // The homepage Journal, grouped: every Field Day with the same heading (the
  // workshop's title, or a session's own `project`) becomes ONE entry listing
  // all its dates, oldest first; journal posts stay as single entries. Ordered
  // by each entry's most recent date. Which dates have passed is decided on
  // the page against the visitor's clock (see .pastdate in index.njk).
  eleventyConfig.addCollection("journalGrouped", (api) => {
    const days = api
      .getFilteredByTag("session")
      .filter((item) => !item.data.proposed)
      .filter((item) => !item.data.hideFromRecent);
    const groups = new Map();
    for (const d of days) {
      const key = d.data.heading;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(d);
    }
    const entries = [];
    for (const [heading, items] of groups) {
      items.sort((a, b) => a.date - b.date);
      // order by the most recent date that has happened (as of the build)
      const past = items.filter((i) => i.data.isPast);
      const ref = past.length ? past[past.length - 1] : items[items.length - 1];
      entries.push({ kind: "group", heading, items, date: ref.date });
    }
    for (const post of api.getFilteredByTag("journal").filter((i) => !i.data.hideFromRecent)) {
      entries.push({ kind: "post", item: post, date: post.date });
    }
    return entries.sort((a, b) => b.date - a.date);
  });

  // "Fri · Aug 7" — matches the `day:` style Field Days use. UTC, because a
  // YAML date is midnight UTC and would slip a day in a western timezone.
  // "Oct 15" — short form for the hero slideshow labels.
  eleventyConfig.addFilter("journalShort", (date) =>
    new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
  );

  eleventyConfig.addFilter("journalDay", (date) => {
    const d = new Date(date);
    const wd = d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
    const md = d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    return `${wd} · ${md}`;
  });

  // The sessions belonging to one workshop category. Sessions live in
  // src/sessions/*.md and are flattened by _data/sessions.js; workshops.js no
  // longer carries its own copy, so category pages filter the global list.
  eleventyConfig.addFilter("forWorkshop", (sessions, slug) =>
    (sessions || []).filter((s) => s.slug === slug)
  );

  // Format date as "Month Year"
  eleventyConfig.addFilter("displayDate", function(date) {
    return new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  });

  // Rewrite root-relative URLs to absolute. Needed for the RSS feed: email
  // clients and feed readers have no site origin to resolve "/assets/..."
  // against, so images and links must be fully qualified.
  eleventyConfig.addFilter("absoluteUrls", function (html, base) {
    if (!html) return html;
    return String(html)
      .replace(/(src|href)="\/(?!\/)/g, `$1="${base}/`)
      .replace(/(srcset)="\/(?!\/)/g, `$1="${base}/`);
  });

  // RFC-822 date, as required by RSS 2.0 <pubDate>
  eleventyConfig.addFilter("rfc822", function (date) {
    return new Date(date).toUTCString();
  });

  // Add filter to check if event is upcoming
  eleventyConfig.addFilter("isUpcoming", function(eventDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const event = new Date(eventDate);
    event.setHours(0, 0, 0, 0);
    return event >= today;
  });

  // Collections
  eleventyConfig.addCollection("allEvents", (collection) => {
    return collection.getFilteredByGlob("src/events/**/*.md")
      .filter(item => !item.data.draft)
      .sort((a,b)=> (b.date - a.date)); // Sort all events reverse chronologically
  });

  eleventyConfig.addCollection("recentEvents", (collection) => {
    return collection.getFilteredByGlob("src/projects/**/*.md")
      .filter(item => !item.data.draft)
      .sort((a, b) => {
        const aMtime = fs.statSync(a.inputPath).mtime;
        const bMtime = fs.statSync(b.inputPath).mtime;
        return bMtime - aMtime; // Sort by file modification time, most recent first
      });
  });

  eleventyConfig.addCollection("aboutContent", (collection) => {
    return collection.getFilteredByGlob("src/about/about.md");
  });

  eleventyConfig.addCollection("allWorkshops", (collection) => {
    return collection.getFilteredByGlob("src/workshops/**/*.md")
      .filter(item => !item.data.draft) // Exclude drafts
      .sort((a,b)=> (a.data.title.localeCompare(b.data.title))); // Sort workshops alphabetically by title
  });

  eleventyConfig.addCollection("allFoundations", (collection) => {
    return collection.getFilteredByGlob("src/foundations/**/*.md")
      .filter(item => !item.data.draft)
      .filter(item => !item.data.archived) // Exclude archived foundations
      .sort((a,b)=> (a.data.title.localeCompare(b.data.title))); // Sort foundations alphabetically by title
  });

  // Journal collection - sorted by date, newest first
  eleventyConfig.addCollection("journal", (collection) => {
    return collection.getFilteredByTag("journal")
      .sort((a, b) => b.date - a.date);
  });

  // Recent journal posts for homepage (last 3)
  eleventyConfig.addCollection("recentJournal", (collection) => {
    return collection.getFilteredByTag("journal")
      .sort((a, b) => b.date - a.date)
      .slice(0, 10);
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site"
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk"
  };
};