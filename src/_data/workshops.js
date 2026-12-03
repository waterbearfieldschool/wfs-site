// Field Day CATEGORIES.
//
// A category carries the shared identity of a strand of Field Days: its colour,
// stock image, summary, and the defaults a session inherits when it does not
// say otherwise (about, forWhom, bring, location).
//
// It does NOT list its days. Each Field Day is one markdown file in
// src/sessions/, and _data/sessions.js flattens those into the schedule. That
// used to live here as a nested `sessions` array, which meant every day's
// facts existed in two places; adding a day now means adding a file.
//
// A category page (/w/<slug>/) finds its days with the `forWorkshop` filter.

module.exports = [
  {
    slug: "afterschool",
    cartShort: "Farm Afterschool",
    title: "Farm Afterschool",
    short: "Afterschool",
    color: "#7a4f86",
    img: "/assets/images/series/waterbear-zines.png",
    blurb: "Short hikes on the trails, harvesting acorns, checking on what\u2019s growing at the farm, making zines, and small carpentry projects like building toolboxes.",
    about: [
      "We meet at the farm after school for a couple of hours of hands-on, outdoor, screen-free time together.",
      "We\u2019ll go on short hikes on the trails, harvest acorns, check on what\u2019s growing at the farm, make zines, and take on small carpentry projects like building toolboxes."
    ],
    forWhom: "Adults and kids 6+ (an adult caregiver needs to accompany kids under 14).",
    bring: "Closed\u2011toe shoes and weather\u2011appropriate clothing. Tools and materials are provided.",
    location: "Hannan Healthy Foods Farm, Lincoln, MA",
    locationNote: "Exact address sent when you register."
  },
  {
    slug: "offgrid",
    // A series: several dates, one listing. The schedule shows a single card
    // for the whole run, and its page (series.path) offers every date at once,
    // so people can sign up for as many as they like in one checkout. Each
    // date is still its own session file with its own capacity.
    series: {
      path: "/off-grid-fridays/",
      when: "Fridays",
      unit: "Friday",
    },
    cartShort: "Off-Grid Friday",
    title: "Off-Grid Fridays",
    short: "Off-Grid",
    color: "#3f6b2f",
    img: "/assets/images/sessions/2026-08-19-solar/04-panel.jpg",
    blurb: "On Fridays we meet at a farm to work on real projects that help us depend less on the grid: energy, water, growing, heat and cooling, comms, transport, and clothing.",
    about: [
      "On Fridays we meet at a farm and work on projects that help farms and other folks transition away from dependence on the grid. We learn the principles by building the real thing, and what we build stays on the farm and gets used.",
      "Energy \u2014 solar panels, batteries, and charge controllers; assessing energy needs; units; battery chemistries; types of solar controller; debugging with a multimeter.",
      "Water \u2014 rainwater collection; a handwashing station; a shower with a solar thermal or solar electric water heater; filtering water through gravel, sand, and biochar.",
      "Growing \u2014 a mobile hoop house \u00e0 la Eliot Coleman; cold frames; bending and cutting pipe; plastic coverings and recycled windows.",
      "Heat and cooling \u2014 heated jackets and blankets that run on small batteries, such as drill batteries; sizing off-grid heating and cooling; a solar-powered CoolBot.",
      "Comms, transport, and clothing \u2014 GMRS and LoRa mesh radio; temperature monitoring; an electric wheelbarrow and carts; sewing, and DIY electric blankets."
    ],
    forWhom: "Adults and kids 6+ (an adult caregiver needs to accompany kids under 14).",
    bring: "Closed\u2011toe shoes and weather\u2011appropriate clothing. Tools and parts are provided.",
    location: "Hannan Healthy Foods Farm, Lincoln, MA",
    locationNote: "Exact address sent when you register."
  },
  {
    slug: "farmtryout",
    // One-off days in the last week of October, before the winter session:
    // plant the lettuce, tour the farm, hear the plan. Not a series, so each
    // day has its own page and is booked on its own.
    cartShort: "Lettuce Transplanting & Farm Tour",
    title: "Winter Lettuce Transplanting & Farm Tour",
    short: "Transplanting",
    color: "#8a6d1f",
    img: "/assets/images/sessions/2026-10-23-afterschool/lettuce-transplanting.jpg",
    imgPos: "72% 50%",
    blurb: "Help transplant the winter lettuce, tour the farm, and hear what we'll be building this winter. A good way to see if Winter Farm Days are a fit.",
    about: [
      "We've just cleared a hoop house at Hannan Healthy Foods to grow lettuce through the winter, and our lettuce starts are going in now. Come help transplant them, take a tour of the farm, and hear about the projects we'll be taking on.",
      "It's a chance to get a feel for Winter Farm Days, coming soon: cold frames, rain barrels, solar, mapping the farm, and zines. And if you'd like to watch the lettuce you transplanted grow, come back for Winter Farm Days and become its steward. Sign-ups open soon, by the day or by the month."
    ],
    forWhom: "Ages 6 to adult. Kids should be interested in, and ready to be trained on, small hand tools. An adult caregiver needs to accompany kids under 14.",
    bring: "Closed‑toe shoes, warm layers and weather‑appropriate clothing. Tools and materials are provided.",
    location: "Hannan Healthy Foods Farm, Lincoln, MA",
    locationNote: "Exact address sent when you register.",
    emailWho: "Ages 6 to adult. An adult caregiver needs to accompany kids under 14.",
    emailNote: [
      "Some of the planned activities will take place near existing growing crops we should avoid damaging. If you think your kiddo currently enjoys stomping and chopping and digging too much for this to be plausible (understandable! stomping and chopping are fun!), let us know — we'll have other activities available!",
      "When you arrive, we'll ask you to sign a waiver, as well as a consent form around photos (we sometimes like to post photos of folks from field school events when doing outreach — but you have total control over that, and need to 'opt in' for us to use them.)"
    ]
  },
  {
    slug: "winterfarm",
    order: 1,   // listed first when it shares a date with another program
    // One program, run as a series: kids and caregivers, 10-12, several
    // mornings a week, each day with its own focus (the session file's
    // `focus`). Pick days one at a time; past the month cap the days are
    // covered by one month line instead (see monthCap and wfs-series-panel.js).
    series: {
      path: "/winter-farm-days/",
      when: "Mon · Tue · Thu · Fri",
      unit: "day",
      calendar: true,
      // per group, per calendar month, by registration type; types not listed
      // here (free, teach) have no cap
      monthCap: { supporter: 100 },
      // a month that starts partway through costs less (Nov 2026 runs 9-20)
      monthCapFor: { "2026-11": { supporter: 50 } },
      // registration closes this many hours before a day starts
      bookAheadHours: 24,
    },
    cartShort: "Winter Farm Day",
    title: "Winter Farm Days: Planting & Nature Walk",
    short: "Winter Farm",
    color: "#8a6d1f",
    img: "/assets/images/sessions/2026-10-23-afterschool/lettuce-transplanting.jpg",
    imgPos: "72% 50%",
    blurb: "Mornings on the farm for kids and their grown-ups: planting, cold frames, rain barrels, solar, mapping, zines. Come for a day, a few, or the whole month.",
    // shown on the homepage card under the blurb
    cardFocus: {
      label: "December focus:",
      text: "Planting greens in the hoop house, and building cold frames from recycled pallets."
    },
    about: [
      "We've just cleared a hoop house at Hannan Healthy Foods to grow some winter crops, and Winter Farm Days are how we'll look after it: planting, watering, and checking on what's growing, alongside cold frames, rain barrels, solar, mapping the farm, and zines.",
      "Each morning has its own focus, shown on its date below. Come to one, a few, or every day this month. Past a few days, the month price kicks in automatically."
    ],
    forWhom: "Ages 6 to adult. Kids should be interested in, and ready to be trained on, small hand tools. An adult caregiver needs to accompany kids under 14.",
    bring: "Closed‑toe shoes, warm layers and weather‑appropriate clothing. Tools and materials are provided.",
    location: "Hannan Healthy Foods Farm, Lincoln, MA",
    locationNote: "Exact address sent when you register.",
    emailWho: "Ages 6 to adult. An adult caregiver needs to accompany kids under 14.",
    emailNote: [
      "Some of the planned activities will take place near existing growing crops we should avoid damaging. If you think your kiddo currently enjoys stomping and chopping and digging too much for this to be plausible (understandable! stomping and chopping are fun!), let us know — we'll have other activities available!",
      "When you arrive, we'll ask you to sign a waiver, as well as a consent form around photos (we sometimes like to post photos of folks from field school events when doing outreach — but you have total control over that, and need to 'opt in' for us to use them.)"
    ]
  },
  {
    slug: "resilience",
    order: 2,
    // Second winter program (Nov 2026; called Transition Engineering for its
    // first hour live): adults, evenings and Saturday mornings,
    // one focus per month. Same machinery as winterfarm.
    series: {
      path: "/resilient-design/",
      when: "Afternoons, 3:30–6 PM",
      // `when` already says the times (they differ by day), so pages don't
      // append the first session's time to it
      whenHasTime: true,
      unit: "session",
      calendar: true,
      // one session per registration: step 3 is pick-one, no shortcuts
      // (Dec 2026, Don's call)
      single: true,
      // no month price for this series (Nov 2026: Winter Farm only)
      bookAheadHours: 24,
    },
    // the month's focus is in the title while there is one focus a month
    cartShort: "Mesh Radio",
    title: "Resilient Design: Mesh Radio",
    short: "Resilient Design",
    color: "#3f6b2f",
    img: "/v6img/ws-mesh.jpg",
    blurb: "Resilient design: practical, decentralized approaches to food, water, energy, communications, heating and cooling.",
    // shown on the homepage card under the blurb
    cardFocus: {
      label: "December focus: Intro to Mesh Radio.",
      text: "Learn to use and build inexpensive radios that allow for local, secure communication even if the grid is down."
    },
    // HTML (links, emphasis): rendered unescaped
    about: [
      "<b>Resilient Design:</b> How do we work on resilient technologies that allow us to work off grid in a decentralized way, across food, water, energy, communications, heating and cooling? Every month, we learn to build and repair working, decentralized systems in each of these areas.",
      "December's focus is on <a href=\"https://www.youtube.com/watch?v=AsKzbXKYMOk\"><b>mesh radio</b></a>: small, inexpensive radio devices (around $30) that are able to send and relay messages <em>without</em> relying on cellular towers or the internet. These devices connect to your smartphone via Bluetooth, then use LoRa (Long Range) radio technology to communicate with other mesh nodes up to several miles away, even if the cellular network or power grid is down.",
      "In our meetings, we'll be learning to use pre-built mesh radio devices, how to build our own, and how to deploy mesh radio repeaters to extend the network."
    ],
    forWhom: "Adults and teens 14+.",
    bring: "A laptop if you have one, and a phone. Radios and parts are provided.",
    location: "Hannan Healthy Foods Farm, Lincoln, MA",
    locationNote: "Exact address sent when you register.",
  },
  {
    slug: "water",
    cartShort: "Water",
    title: "Working with Water",
    short: "Water",
    color: "#2c8299",
    img: "/v6img/ws-rain.jpg",
    blurb: "Catching rain, moving it, and cleaning it \u2014 the plumbing and practice of making water useful at home and on the farm.",
    about: [
      "Rain that lands on a roof is the easiest water you will ever get, and most of it runs straight into a drain. We look at how to catch it, hold it, and get it where it is wanted.",
      "Hands on the actual fittings: downspouts, diverters, overflow, and the small number of parts that do most of the work."
    ],
    forWhom: "Adults and kids 6+ (an adult caregiver needs to accompany kids under 14).",
    bring: "Closed\u2011toe shoes and weather\u2011appropriate clothing. Tools and parts are provided.",
    location: "Umbrello Hay Field, Lincoln, MA",
    locationNote: "Exact address sent when you register."
  },
  {
    slug: "solar",
    cartShort: "Solar Bench",
    title: "Solar Power & Electronics Bench",
    short: "Solar",
    color: "#2f5a92",
    img: "/v6img/ws-solar.jpg",
    blurb: "Learn the basics of electricity by hooking up small solar panels, lights, batteries, and motors, and measuring voltage, current, and resistance with a multimeter.",
    about: [
          "We start from the very beginning — what a volt is, what a battery actually does — and build up, part by part, hooking up small solar panels, lights, batteries, and motors.",
          "Along the way you'll get comfortable with a multimeter, measuring voltage, current, and resistance for yourself. Nothing is a black box: by the end you'll understand every wire."
    ],
    forWhom: "Adults and kids 6+ (an adult caregiver needs to accompany kids under 14)",
    bring: "Just yourself — tools and parts are provided.",
    location: "Lincoln Park, Somerville",
    locationNote: "Exact address sent when you register.",
  },
  {
    slug: "woodworking",
    cartShort: "Woodworking",
    title: "Woodworking",
    short: "Woodworking",
    color: "#a86f28",
    img: "/v6img/pg-wood.jpg",
    blurb: "Use simple hand tools to build useful objects like a portable work bench, a toolbox, a birdbox, an easel, a bench.",
    about: [
          "Use simple hand tools to build useful, real objects — and take your work home.",
          "You'll learn to measure, cut, and join, at a pace that works for first‑timers and kids alike."
    ],
    forWhom: "Adults and kids 6+ (an adult caregiver needs to accompany kids under 14). Good for first‑timers.",
    bring: "Closed‑toe shoes. Tools and wood are provided.",
    location: "Lincoln Park, Somerville",
    locationNote: "Exact address sent when you register.",
  },
  {
    slug: "music",
    cartShort: "Instrument Making",
    title: "Music & Instrument Making",
    short: "Music",
    color: "#7b6bb5",
    img: "/v6img/pg-music.jpg",
    blurb: "Learn to build and play simple instruments together.",
    about: [
          "Part jam session, part workshop: we build simple instruments from everyday materials, then play them together.",
          "No musical background needed — the point is to make sound, make something, and have fun doing it as a group."
    ],
    forWhom: "All ages welcome (an adult caregiver needs to accompany kids under 14).",
    bring: "An instrument if you have one — otherwise we'll make some.",
    location: "Lincoln Park, Somerville",
    locationNote: "Exact address sent when you register.",
  },
  {
    slug: "zines",
    cartShort: "Zines",
    title: "Zines & Printmaking",
    short: "Zines",
    color: "#b0413e",
    img: "/v6img/ws-zines-press.jpg",
    blurb: "Make small zines and booklets using simple needle-and-thread binding, and learn how to lay out your material so your zines are easy to print.",
    about: [
          "We'll use simple needle-and-thread binding techniques to make small zines and booklets you can take home.",
          "Along the way you'll learn how to lay out your material so zines are easy to print — and easy to share."
    ],
    forWhom: "All ages welcome (an adult caregiver needs to accompany kids under 14). No experience needed.",
    bring: "Just yourself — paper, needles, thread, and printing materials are provided.",
    location: "Lincoln Park, Somerville",
    locationNote: "Exact address sent when you register.",
  },
  {
    slug: "plant-id",
    cartShort: "Plant ID",
    title: "Plant ID & Mapping",
    short: "Plant ID",
    color: "#3f7d54",
    img: "/v6img/ws-plantid.jpg",
    blurb: "Learn the names of some of the trees and plants around you, and how to read, use, and make maps.",
    about: [
          "A walking session: we learn the names of the trees and plants around us — how to tell them apart, and what people have used them for over time.",
          "We'll also learn to read and use maps of where we are, and start making our own. Bring your curiosity and comfortable shoes."
    ],
    forWhom: "All ages welcome (an adult caregiver needs to accompany kids under 14).",
    bring: "Comfortable walking shoes, water, and weather‑appropriate clothing.",
    location: "Umbrello Hay Field, Lincoln, MA",
    locationNote: "Meeting spot sent when you register.",
  },
  {
    slug: "biketrailer",
    cartShort: "Bike Trailer",
    title: "Building Bike Trailers",
    short: "Bike Trailers",
    color: "#55606b",
    img: "/v6img/ws-biketrailer-patent.jpg",
    blurb: "Build a cargo trailer for a bicycle out of electrical conduit and a pair of recycled kids' bike wheels — about $40 of parts, and it carries real loads.",
    about: [
      "A bike trailer is the cheapest cargo capacity there is, and you can make one in a morning. Ours uses two ten‑foot lengths of half‑inch electrical conduit, a pair of recycled 16″ children's bicycle wheels, four laser‑cut steel dropouts, and a handful of bolts — about $40 all in.",
      "You'll learn to bend conduit, which is the one real skill in it, and then drill, bolt and hitch the frame together. The design comes from Edge Collective and the Somerville Bike Kitchen, and the files are open — so you can make another one, or a bigger one, after you go home."
    ],
    forWhom: "Adults and kids 6+ (an adult caregiver needs to accompany kids under 14). No experience needed.",
    bring: "Closed‑toe shoes. Bring your bike if you'd like to fit the hitch to it. Tools and parts are provided.",
    location: "Lincoln Park, Somerville",
    locationNote: "Exact address sent when you register.",
  },
  {
    slug: "coldframe",
    cartShort: "Cold Frames",
    title: "Cold Frames & Winter Growing",
    short: "Cold Frames",
    color: "#4a7c3f",
    img: "/v6img/ws-coldframe.jpg",
    blurb: "Build a cold frame and keep growing food through the cold months \u2014 the simplest season-extending structure there is, and one you can reproduce at home.",
    about: [
      "A cold frame is a box with a clear lid, and it is the cheapest way to push a growing season weeks further at both ends. We look at how they work, what makes a good one, and why the old designs settled where they did.",
      "We design first, then build \u2014 working through the details so the result is something you can copy at home without a plan from us."
    ],
    forWhom: "Adults and kids 6+ (an adult caregiver needs to accompany kids under 14). All skill levels welcome.",
    bring: "Closed\u2011toe shoes and weather\u2011appropriate clothing. Tools and materials are provided.",
    location: "Umbrello Hay Field, Lincoln, MA",
    locationNote: "Exact address sent when you register.",
  },
  {
    slug: "humanpower",
    cartShort: "Human Power",
    title: "Human-Powered Machines",
    short: "Human Power",
    color: "#8a5a2b",
    img: "/v6img/pj-humanpower.jpg",
    blurb: "Pedal and treadle machines \u2014 how they work, what they are good for, and what people have already figured out. Design and demonstration.",
    about: [
      "Before small motors were cheap, a lot of useful work was done by legs. Those machines were refined for decades and then mostly forgotten, and the designs still hold up.",
      "We work from published designs \u2014 Low\u2011Tech Magazine, Farm Hack and others \u2014 look at what makes them work, and demonstrate what we have."
    ],
    forWhom: "Adults and kids 6+ (an adult caregiver needs to accompany kids under 14). All skill levels welcome.",
    bring: "Closed\u2011toe shoes and weather\u2011appropriate clothing.",
    location: "Umbrello Hay Field, Lincoln, MA",
    locationNote: "Exact address sent when you register.",
  },
  {
    slug: "knots",
    cartShort: "Knots",
    title: "Knots & Rope Work",
    short: "Knots",
    color: "#56707d",
    img: "/v6img/ws-knots.jpg",
    blurb: "A handful of knots does almost everything \u2014 hitching, lashing, tensioning, joining. Learn the ones worth knowing and when each is the right one.",
    about: [
      "Most people know one knot and use it for everything. A small repertoire \u2014 a bend, a hitch, a loop, a lashing \u2014 covers nearly every job on a farm, a boat or a build site.",
      "We tie them until the hands remember, then use them on something real: tensioning a line, lashing a frame, rigging a tarp."
    ],
    forWhom: "All ages welcome (an adult caregiver needs to accompany kids under 14). No experience needed.",
    bring: "Just yourself \u2014 rope and cord are provided.",
    location: "Umbrello Hay Field, Lincoln, MA",
    locationNote: "Exact address sent when you register.",
  },
  {
    slug: "workbench",
    cartShort: "Workbench",
    title: "Build a Workbench",
    short: "Workbench",
    color: "#7a5230",
    img: "/v6img/ws-foldingtable.jpg",
    blurb: "Build a workbench you can carry to the work and put away afterwards \u2014 the one tool that makes every other tool usable.",
    about: [
      "A bench is the first tool. Without one you are holding the work with your knee; with one, everything else becomes possible. And a bench that folds is a bench you can take to the job instead of carrying the job to it.",
      "We build through the design together, working out the details so the result is something you can reproduce at home without a plan from us."
    ],
    forWhom: "Adults and kids 6+ (an adult caregiver needs to accompany kids under 14). All skill levels welcome.",
    bring: "Closed\u2011toe shoes and weather\u2011appropriate clothing. Tools and materials are provided.",
    location: "Umbrello Hay Field, Lincoln, MA",
    locationNote: "Exact address sent when you register.",
  },
];
