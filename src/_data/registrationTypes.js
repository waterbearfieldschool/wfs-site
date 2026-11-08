// Registration types. Order matters — the first is listed first, so the paid
// option leads and the free one is a deliberate choice rather than the default.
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
    blurb: "Can't swing it right now? Come anyway. No cost, nothing owed." },
  // Headcount without a second charge: one main registration covers a group,
  // and each extra person is a $0 line so the day's capacity, which register()
  // counts as the sum of all registration lines, stays honest. Listed last, and
  // the day panels refuse it without a main registration beside it.
  { id: "household", label: "Each additional person", price: 0,
    blurb: "Kids or adults coming along with you. Add one for each, so we know how many to expect. No extra cost." },
];
