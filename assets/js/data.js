/* ------------------------------------------------------------------
   CONTENT
   ------------------------------------------------------------------
   This is the only file you need to edit. Everything else reads from it.
   ------------------------------------------------------------------ */

/* NOT IN USE. The "Watch the reel" button became "Watch videos" at the
   client's request and now opens the project list instead, so nothing
   reads this. Left here, rather than deleted, because restoring a
   showreel later is then a one-line change in main.js. Do not spend time
   filling it in.                                                       */
window.SHOWREEL = {
  title: "Showreel 2026",
  client: "",
  year: "2026",
  tags: "Selected work",
  type: "youtube",          // "youtube" | "vimeo" | "file"
  id: "ScMzIvxBSi4",
  poster: "assets/img/placeholder-01.svg"
};

/* ------------------------------------------------------------------
   Each project:
     title    - shown large in the index and over the video
     client   - small line under the title (optional)
     year     - shown on the right of the index row
     tags     - short category, e.g. "Commercial"
     type     - "youtube" | "vimeo" | "file"
     id       - YouTube/Vimeo ID   (for "youtube" / "vimeo")
     src      - path to an .mp4    (for "file")
     poster   - still shown on hover and before the video loads
     preview  - OPTIONAL silent 2-5s .mp4 loop for the hover preview
   ------------------------------------------------------------------ */
window.PROJECTS = [
  { title:"Nocturne",       client:"Maison Lumière",  year:"2025", tags:"Commercial",  type:"youtube", id:"ScMzIvxBSi4", poster:"assets/img/placeholder-01.svg", preview:"" },
  { title:"The Long Road",  client:"Atlas Motors",    year:"2025", tags:"Brand Film",  type:"youtube", id:"ScMzIvxBSi4", poster:"assets/img/placeholder-02.svg", preview:"" },
  { title:"Saltwater",      client:"Côte Hotels",     year:"2024", tags:"Travel",      type:"youtube", id:"ScMzIvxBSi4", poster:"assets/img/placeholder-03.svg", preview:"" },
  { title:"First Light",    client:"Independent",     year:"2024", tags:"Short Film",  type:"youtube", id:"ScMzIvxBSi4", poster:"assets/img/placeholder-04.svg", preview:"" },
  { title:"In Motion",      client:"Verve Athletics", year:"2024", tags:"Campaign",    type:"youtube", id:"ScMzIvxBSi4", poster:"assets/img/placeholder-05.svg", preview:"" },
  { title:"Quiet Hours",    client:"Studio Ora",      year:"2023", tags:"Documentary", type:"youtube", id:"ScMzIvxBSi4", poster:"assets/img/placeholder-06.svg", preview:"" }
];

/* What he actually sells. Shown in About so a client sees it in 3 seconds. */
window.SERVICES = [
  "Brand films",
  "Commercials",
  "Events & weddings",
  "Social content",
  "Documentary",
  "Colour grading"
];

/* NOTE — there is deliberately no client logo strip and no stats row
   ("120+ projects", "8 years"). Putting numbers on a real person's
   site that nobody has verified is a liability, not social proof.
   If Chakib gives you real figures and real client names, they can
   be added back and they will mean something. Until then the work
   itself is the proof.                                              */

/* ------------------------------------------------------------------
   CONTACT
   ------------------------------------------------------------------ */
window.CONTACT = {
  email: "Kadichakib851@gmail.com",
  phone: "+974 7150 3255",

  /* The city is deliberately not stated. "Based in Algiers" was a guess and
     the evidence now points both ways: the phone number is Qatari (+974) but
     the work in the Drive folder is shot in Oran and Sidi Attallah. Rather
     than print the wrong city on his own site, this says only the part that
     is certainly true. Put the city back once he confirms it.           */
  location: "Available worldwide",

  /* false removes the "Available for commissions" line above the name.
     Off at the client's request — it was not in the PSD, and dropping it
     buys back a line of height on a phone. Set true to bring it back. */
  available: false,

  /* Empty until he sends the real handles. A link to "#" looks like a
     working link and goes nowhere, which is worse on a portfolio than
     having no social row at all. Add them back as
       { label: "Instagram", url: "https://instagram.com/..." }          */
  socials: []
};
