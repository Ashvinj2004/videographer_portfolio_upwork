/* ------------------------------------------------------------------
   CONTENT
   ------------------------------------------------------------------
   This is the only file you need to edit. Everything else reads from it.
   ------------------------------------------------------------------ */

/* ------------------------------------------------------------------
   VIMEO AUTO-SYNC
   ------------------------------------------------------------------
   The number in https://vimeo.com/user191654149 — Chakib's account.
   On load the site reads that account and shows whatever is in it, so a
   film he uploads appears here on its own and nobody has to touch this
   file. The list below is the floor, not the whole list: if Vimeo is
   slow, blocked or offline the site falls back to exactly these, which
   is why the sync is allowed to fail quietly.

   Films are shown newest first, the order Vimeo returns.

   Set this to "" to turn the sync off and show only the list below.

   Two things worth knowing:
     · Only PUBLIC videos come back from this feed. Anything he sets to
       private or password-protected will not appear.
     · A film listed below keeps the title written here. Anything new
       gets its Vimeo name, cleaned up ("bladi hotel - HD 1080p" becomes
       "Bladi Hotel"), so he should name his uploads the way he wants
       them read.
   ------------------------------------------------------------------ */
window.VIMEO_USER = "191654149";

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
     type     - "vimeo" (also supports "youtube" / "file")
     id       - the number at the end of the Vimeo URL
     ratio    - "16/9" for landscape, "9/16" for a vertical/phone video.
                The lightbox sizes itself to this, so a vertical film
                plays tall instead of as a stamp in a wide black box.
     poster   - the still. Taken from Vimeo once, so no visitor pays for
                14 thumbnail lookups on load. If one ever stops loading,
                refresh them all from:
                  https://vimeo.com/api/v2/user/191654149/videos.json
                (field "thumbnail_large"). A dead poster is not fatal —
                the frame falls back to a placeholder rather than black.
     client / year / tags - blank on purpose. Chakib has not said who
                each film was for or when it was shot, and inventing
                that on a real portfolio is worse than leaving it out.
                Fill them in when he tells you and the rows will show it.
   ------------------------------------------------------------------ */
window.PROJECTS = [
  { title:"Sidi Attallah Promotion",          type:"vimeo", id:"1257617145", ratio:"16/9",
    poster:"https://i.vimeocdn.com/video/2241243742-4e382492df2d8ccbeb123c4d7ca616afa8b1453e389824629dd0c712eb1c3845-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Oran Bay Hotel",                   type:"vimeo", id:"1257617070", ratio:"9/16",
    poster:"https://i.vimeocdn.com/video/2241243662-1fec9e84570cb292d45f87d181dc25c5b91fe5b9f66cdf2ea31d1b090f89869a-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Dorex",                            type:"vimeo", id:"1257617014", ratio:"9/16",
    poster:"https://i.vimeocdn.com/video/2241243609-1be406ddf3c2b350e081036a86b483763073543ecb5623790a9c2e1ead03a907-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Showroom Promo",                   type:"vimeo", id:"1257616920", ratio:"9/16",
    poster:"https://i.vimeocdn.com/video/2241243355-52716e2a8eba3402b6de5b211790c16cc9848eea7f44706787132f7b7484a2cc-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Drink Meridien",                   type:"vimeo", id:"1257616888", ratio:"9/16",
    poster:"https://i.vimeocdn.com/video/2241243313-f6cfaa46522939efb167a7cc2885cb5b5bf7f06c434c971cbd31d324b96a9c9f-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Sidi Attallah — AI Presentation",  type:"vimeo", id:"1257616854", ratio:"16/9",
    poster:"https://i.vimeocdn.com/video/2241243315-777cbc34d2ee283678378e5ab1819666b274cbade7c343a6fa09be2277c41139-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Elogia Sidi Attallah",             type:"vimeo", id:"1257616820", ratio:"9/16",
    poster:"https://i.vimeocdn.com/video/2241243193-d54530d7688fee5e39e1661932c54ac280079fef2160cd91abf2b6b1beaebce4-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Nidamak",                          type:"vimeo", id:"1257616690", ratio:"9/16",
    poster:"https://i.vimeocdn.com/video/2241243015-f68e0416001f39063fcd67d37604ed9fcf492455c08ce38aaf9563568259f46a-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"MDCH Penthouse",                   type:"vimeo", id:"1257616022", ratio:"9/16",
    poster:"https://i.vimeocdn.com/video/2241241905-6f10e5cd1201afa9eab733edb52085bf582cc23882aa6a971f4a5d89a260868c-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Pharmex Geo",                      type:"vimeo", id:"1257615955", ratio:"9/16",
    poster:"https://i.vimeocdn.com/video/2241242008-54d96bdf7779105b163e0ac8fee39e0c6278441e47924852c43793b94e7d9958-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Irid Rexos",                       type:"vimeo", id:"1257604453", ratio:"9/16",
    poster:"https://i.vimeocdn.com/video/2241223006-4970f068f6248173bf3c1f1155c6056db671bd2824cefc0b7c0582444a04be12-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Le Jardin Residence",              type:"vimeo", id:"1257602567", ratio:"16/9",
    poster:"https://i.vimeocdn.com/video/2241219992-50db6f2ace26bd67e6cd7028620976bd8de2667368ee8fb67a663fd522955aa3-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Festival",                         type:"vimeo", id:"785205955", ratio:"16/9",
    poster:"https://i.vimeocdn.com/video/1577733065-f85c15f291c65ac401d89658ab9f7a351f72d5f864f3834068f7b7903c6e5bcf-d_640?region=us",
    client:"", year:"", tags:"" },
  { title:"Casanova",                         type:"vimeo", id:"785196794", ratio:"16/9",
    poster:"https://i.vimeocdn.com/video/1577708078-27f7ff1ff9b37aeb76c0fe6f3196f1f4532fe2ed2e51806c6d9c3e8c496c7046-d_640?region=us",
    client:"", year:"", tags:"" }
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
