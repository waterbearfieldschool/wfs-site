// Registration types. Order matters — the first is listed first. Since Nov 2026
// there are just two: Free first, then Supporter. (Standard and Teach were
// retired; their ids may still appear on older rsvps rows.)
// A group picks exactly one of the step-1 types; `people` types are step 2.
// `price` is a fallback; a session can override its standard price with
// `ticketPrice` in workshops.js.
module.exports = [
  // Free leads (Nov 2026, Don's call): try it first, chip in later if you like.
  { id: "free", label: "Free", price: 0,
    blurb: "If you'd like to try things out first, and maybe chip in later, feel free to choose this option!" },
  { id: "supporter", label: "Supporter", price: 15,
    blurb: "Chip in to cover your group and help keep the sessions running." },
  // Step 2, "who's coming with you": counted, not chosen. Each extra person is
  // a $0 line so the day's capacity, which register() counts as the sum of all
  // registration lines, stays honest. Kids and adults are kept apart so the day
  // knows who to expect. The panels only open these once a step-1 type is
  // picked, so they never stand alone.
  { id: "kids",   label: "Kids",   price: 0, people: true,
    blurb: "Under 14 need a caregiver present." },
  { id: "adults", label: "Adults", price: 0, people: true,
    blurb: "Other grown-ups coming along." },
];
