/* ============================================================
   CHURCH UPDATES: the one file to edit each week.
   ------------------------------------------------------------
   UPCOMING:  dates shown in "Coming Up" on the home page and
              the Events & Prayer page. Each date disappears
              by itself the day after it happens.
              { date: "YYYY-MM-DD", title: "...", note: "..." }
              Add label: "July 2027" to show a month instead of a day.

   ANNOUNCEMENTS: shown newest first. The home page shows the
              three newest; Events & Prayer shows them all.
              Add "until" to hide one after a date, and "link"
              + "linkText" for a button.
              { posted: "YYYY-MM-DD", until: "YYYY-MM-DD",
                title: "...", body: "...", link: "...", linkText: "..." }
   ============================================================ */

const UPCOMING = [
  { date: "2026-12-24", title: "Christmas Eve Prayer", note: "6:30 PM on Zoom" },
  { date: "2026-12-27", title: "Youth Sunday", note: "Our young people lead worship" },
  { date: "2026-12-31", title: "New Year\u2019s Eve Prayer", note: "6:30 PM on Zoom" },
  { date: "2027-01-03", title: "First Sunday of 2027", note: "Worship at 10:00 AM" },
  { date: "2027-01-24", title: "Youth Sunday", note: "Our young people lead worship" },
  { date: "2027-02-28", title: "Youth Sunday", note: "Our young people lead worship" },
  { date: "2027-03-28", title: "Youth Sunday", note: "Our young people lead worship" },
  { date: "2027-07-31", label: "July 2027", title: "Our 100th Church Anniversary", note: "Celebration details coming soon" },
];

const ANNOUNCEMENTS = [
  {
    posted: "2026-12-21",
    title: "Visitor cards are now online",
    body: "Visiting soon, or visited recently? You can now fill out your visitor card online so the church family can welcome you.",
    link: "visit.html#card",
    linkText: "Fill Out a Card",
  },
  {
    posted: "2026-12-20",
    until: "2027-03-01",
    title: "Coats and shoes needed",
    body: "With winter here, our Clothing Ministry is collecting good, wearable coats, shoes and clothes for neighbors in need.",
  },
  {
    posted: "2026-12-19",
    title: "Help stock the Food Pantry",
    body: "Our Food Pantry Ministry welcomes donated food items from the congregation and community to share with neighbors in need.",
  },
  {
    posted: "2026-12-18",
    title: "Our centennial is coming",
    body: "Mt. Vernon turns 100 in July 2027. Celebration details are coming soon.",
    link: "our-story.html",
    linkText: "Read Our Story",
  },
];
