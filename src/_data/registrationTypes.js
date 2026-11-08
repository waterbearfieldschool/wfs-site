// Registration types. Order matters — the first is listed first, so the paid
// option leads and the free one is a deliberate choice rather than the default.
// A group picks exactly one of the step-1 types; `people` types are step 2.
// `price` is a fallback; a session can override its standard price with
// `ticketPrice` in workshops.js.
module.exports = [
  { id: "standard",  label: "Standard",          price: 20,
    blurb: "Covers your whole group for the day." },
  { id: "supporter", label: "Supporter",         price: 40,
    blurb: "Covers your group and quietly pays for another family's spot." },
  // No-cost, but not nothing: instead of paying, you offer to lead a session on
  // something you know. The day page asks what, and the answer rides along on
  // the registration so we can follow it up.
  { id: "teach",     label: "Teach a Future Session", price: 0, teach: true,
    blurb: "Share some skill or idea with us sometime soon." },
  // A plain no-cost registration with nothing attached. Listed below teach, so
  // it is there for anyone who needs it without being the default.
  // Sessions with `freeOnly: true` show only the $0 types.
  { id: "free", label: "Free", price: 0,
    blurb: "If you'd like to try things out first, and maybe chip in later, feel free to choose this option!" },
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
