/* Hardoi tourism concept: all site content lives here. Edit this file to change places, stays, timeline, seasons and distances. */
(() => {
  "use strict";
  const IMG = "https://cdn.s3waas.gov.in/s392c8c96e4c37100777c7190b76d28233/uploads/";
  const COLORS = { faith: "#E0245E", history: "#2B2668", outdoors: "#0D5E4F" };
  const KIND_LABEL = { faith: "Temples and faith", history: "History", outdoors: "Outdoors" };

  const PLACES = [
    {
      id: "prahlad",
      name: "Prahlad Kund",
      where: "Hardoi town",
      cats: ["history", "faith"],
      size: "big",
      short: "The pond at the heart of the Holika story.",
      text: [
        "Hardoi was once Haridrohi, the city of King Hiranyakashyap, who set himself against Hari. His son Prahlad stayed devoted to Vishnu, so the king had his sister Holika, who was said to be safe from fire, sit with the boy in a fire pit.",
        "Holika was consumed by the flames and Vishnu saved Prahlad. The kund marks the place where the story is set.",
      ],
      facts: [
        ["Where", "Hardoi town"],
        ["Known for", "The Prahlad and Holika legend"],
      ],
      q: "Prahlad Kund, Hardoi",
      imgs: [
        "2019/07/2019072524-1.jpg",
        "2019/07/2019072645.jpg",
        "2019/07/2019072641.jpg",
        "2019/07/2019072546.jpg",
      ],
    },
    {
      id: "sankat",
      name: "Sankat Haran Mandir",
      where: "Sakaha, 20 km from Hardoi",
      cats: ["faith"],
      size: "tall",
      short: "An old Shiva temple that comes alive in Sawan.",
      text: [
        "About 20 km from the district headquarters, in Sakaha village, this ancient Shiva temple draws devotees from across the country. Its name says what people come for: Shiva, the remover of troubles.",
        "All through the month of Sawan the grounds feel like a fair, with large crowds of Kanwariyas and Shiva devotees.",
      ],
      facts: [
        ["Where", "Sakaha village"],
        ["Distance", "About 20 km from Hardoi"],
        ["Busiest", "Month of Sawan"],
      ],
      q: "Sankat Haran Mandir, Sakaha, Hardoi",
      imgs: [
        "2019/08/2019080738.jpeg",
        "2019/08/2019080794.jpeg",
        "2019/08/2019080796.jpeg",
        "2019/08/2019080718.jpeg",
      ],
    },
    {
      id: "victoria",
      name: "Victoria Hall",
      where: "Ghanta Ghar, Hardoi town",
      cats: ["history"],
      size: "tall",
      short: "The red clock tower whose bells carried five miles.",
      text: [
        "On 16 February 1886, during celebrations for Queen Victoria’s enthronement, the District Magistrate met local residents and planned a clock tower, the Ghanta Ghar, as a memorial.",
        "A large clock from Britain went up on top. It kept running until 1959–60, and its bells could be heard up to five miles away.",
      ],
      facts: [
        ["Where", "Ghanta Ghar, Hardoi town"],
        ["Planned", "16 February 1886"],
        ["Clock ran until", "1959–60"],
      ],
      q: "Victoria Hall Ghanta Ghar, Hardoi",
      imgs: [
        "2019/07/2019072593.png",
        "2019/07/2019072553.jpg",
        "2019/07/2019072527.jpg",
        "2019/07/2019072526-3.jpg",
      ],
    },
    {
      id: "sandi",
      name: "Sandi Bird Sanctuary",
      where: "Sandi, 19 km from Hardoi",
      cats: ["outdoors"],
      size: "wide",
      short: "A 309-hectare lake that fills with migratory birds.",
      text: [
        "Known for centuries as Dahar Jheel, the lake became a sanctuary in 1990 to protect its habitat for local residents and migratory birds. It covers 309 hectares, and the Garra river, once called Garun Ganga, flows nearby.",
        "Birds begin arriving at the start of winter in November. December to February is the best time to visit. The rare Siberian crane has been seen here in the past.",
      ],
      facts: [
        ["Where", "1 km from Sandi town, near Sandi police station"],
        ["Distance", "19 km on the Hardoi–Sandi road"],
        ["Best time", "December to February"],
        ["Nearest station", "Hardoi"],
      ],
      q: "Sandi Bird Sanctuary, Hardoi",
      imgs: [
        "2019/07/2019072599.png",
        "2019/07/2019072563.jpg",
        "2019/07/2019072588-1.jpg",
        "2019/07/2019072512.jpg",
        "2019/07/2019072561-1.jpg",
      ],
    },
    {
      id: "diler",
      name: "Tomb of Nawab Diler Khan",
      where: "Shahabad",
      cats: ["history"],
      size: "tall",
      short: "The founder of Shahabad and his kankar-stone tomb.",
      text: [
        "Nawab Diler Khan, an Afghan officer under Shah Jahan, founded Shahabad in 1680. He built the Jama Masjid and his own mausoleum from kankar blocks, banded with carved red stone, and a large pond nearby called Narbada.",
        "His palace, Badi Deorhi, is gone, but its two grand gateways still stand. The geographer Joseph Tiefenthaler, who visited in 1770, described it as a brick palace with towers like a fortress.",
      ],
      facts: [
        ["Where", "Shahabad"],
        ["Founded", "1680"],
        ["Also in town", "Jama Masjid, Sankta Devi, Balaji and Baram Baba temples"],
      ],
      q: "Tomb of Nawab Diler Khan, Shahabad, Hardoi",
      imgs: ["2019/07/2019072671.png", "2019/07/2019072628.jpg"],
    },
    {
      id: "baba",
      name: "Baba Mandir",
      where: "Near Prahlad Ghat, Hardoi town",
      cats: ["faith"],
      size: "",
      short: "A 400-year-old temple and its sacred peepal.",
      text: [
        "The temple of Hardoi Baba is about 400 years old and stands a short walk from Prahlad Ghat. It was renovated around 1949.",
        "In its courtyard grows a peepal tree that people call Hardoi Baba ka Darbar, the court of Hardoi Baba.",
      ],
      deva: "हरदोई बाबा का दरबार",
      facts: [
        ["Where", "Near Prahlad Ghat"],
        ["Age", "About 400 years"],
        ["Renovated", "Around 1949"],
      ],
      q: "Baba Mandir, Hardoi",
      imgs: [
        "2019/07/2019072693.png",
        "2019/07/2019072616.jpg",
        "2019/07/2019072615-1.jpg",
        "2019/07/2019072667.jpg",
      ],
    },
    {
      id: "dhobiya",
      name: "Dhobiya Ashram",
      where: "7 km east of Pihani",
      cats: ["outdoors"],
      size: "wide",
      short: "Forest, a natural spring and the Gomti river.",
      text: [
        "Seven kilometres east of Pihani, the ashram lies within the wider Naimisharanya area, where 84,000 Vaishnavas are believed to have done penance.",
        "A natural spring rises to the north-east of the ashram, and the Gomti river runs a short distance away through the woods.",
      ],
      facts: [
        ["Where", "7 km east of Pihani"],
        ["Nearby", "Natural spring and the Gomti river"],
      ],
      q: "Dhobiya Ashram, Pihani, Hardoi",
      imgs: [
        "2019/07/2019090258.jpeg",
        "2019/07/2019072673.jpeg",
        "2019/07/2019072617.png",
        "2019/07/2019072615.jpg",
        "2019/07/2019072613.jpg",
      ],
    },
    {
      id: "hatya",
      name: "Hatya Haran Teerth",
      where: "Sandila tehsil",
      cats: ["history", "faith"],
      size: "",
      short: "The lake where Rama is said to have bathed.",
      text: [
        "Hatya Haran Teerth sits on the holy Naimisharanya parikrama route in Sandila tehsil. The story goes that after killing Ravana, Rama came to bathe in this lake to be free of the sin.",
        "Pilgrims still come here to bathe for the same reason.",
      ],
      facts: [
        ["Where", "Sandila tehsil"],
        ["On the route of", "Naimisharanya parikrama"],
      ],
      q: "Hatya Haran Teerth, Sandila, Hardoi",
      imgs: [
        "2019/07/2019072652.png",
        "2019/07/20190726100.jpg",
        "2019/07/2019072645-1.jpg",
        "2019/07/2019072637.jpg",
      ],
    },
    {
      id: "roza",
      name: "Roza Sadar Jahan",
      where: "Pihani",
      cats: ["history", "faith"],
      size: "wide",
      short: "Carved red-sandstone pavilions and arches.",
      text: [
        "A complex of pillared halls and arches in red sandstone, set in open grounds in Pihani.",
        "A full write-up for this site is still to come.",
      ],
      facts: [["Where", "Pihani"]],
      q: "Roza Sadar Jahan, Pihani",
      imgs: [
        "2019/08/2019080233.jpg",
        "2019/08/2019080267.jpg",
        "2019/08/2019080265.jpg",
        "2019/08/20190802100.jpg",
        "2019/08/2019080249.jpg",
      ],
    },
    {
      id: "narpati",
      name: "Raja Narpati Singh Smarak",
      where: "Ruiya Garhi, Madhoganj",
      cats: ["history"],
      size: "",
      short: "Memorial to the raja who held off the British.",
      text: [
        "Ruiya Garhi, a small village 2 km north of Madhoganj, was home to Raja Narpati Singh. After the British took most of Awadh, they turned to Hardoi, and his forces beat them back again and again.",
        "In the fifth battle the British came with many more soldiers and cannon. His men held their ground, but the raja was killed in the fighting.",
      ],
      facts: [
        ["Where", "Ruiya Garhi, 2 km north of Madhoganj"],
        ["Remembered for", "The 1857 struggle"],
      ],
      q: "Raja Narpati Singh Smarak, Ruiya Garhi, Madhoganj",
      imgs: ["2019/07/2019072663.png", "2019/07/2019072677.jpg", "2019/07/2019072694.jpg"],
    },
    {
      id: "bawan",
      name: "Bawan Puri",
      where: "Bawan village",
      cats: ["history"],
      size: "",
      short: "Suraj Kund and the old Nakatiya Devi temple.",
      text: [
        "East of Bawan village is a pond called Suraj Kund, and beside it the ancient Nakatiya Devi temple. Broken statues rest under a peepal tree in front.",
        "Legend says the idol of Kusumbi Devi was damaged by a weapon, and she has been called Nakatiya Devi ever since. People from Bawan and nearby villages pray here before any auspicious work.",
      ],
      facts: [
        ["Where", "East of Bawan village"],
        ["Look for", "Suraj Kund and the peepal tree"],
      ],
      q: "Bawan, Hardoi",
      imgs: [
        "2019/08/2019080885.jpeg",
        "2019/08/2019080890.jpeg",
        "2019/08/2019080895.jpeg",
        "2019/08/2019080846.jpeg",
        "2019/08/2019080887.jpeg",
      ],
    },
  ];
  const HERO = ["prahlad", "victoria", "roza", "dhobiya", "sankat"];

  const STAYS = [
    { n: "Treat Garden", t: "Hotel", a: "Near DM Chauraha", e: "rs134190@gmail.com" },
    { n: "Hotel Basant Leela", t: "Hotel", a: "Ghanta Ghar Road", e: "vasantleelehotel@gmail.com" },
    { n: "Atithi Hotel", t: "Hotel", a: "Opposite Police Lines", e: "anugupta2011@gmail.com" },
    { n: "Hotel Neel Kanth", t: "Hotel", a: "Canal Road", e: "dgisalwaysonline@gmail.com" },
    { n: "Treat N Fun", t: "Hotel", a: "M G Marg", p: "9415149171", e: "sanjay30180@gmail.com" },
    {
      n: "Panchratan Ratan Marriage Lawn",
      t: "Guesthouse",
      a: "Azad Nagar",
      p: "8574990050",
      e: "anugupta2011@gmail.com",
    },
    { n: "Narain Dhaam", t: "Guesthouse", a: "Laxmi Purwa", p: "9565889990", e: "jeeteshdixit23@gmail.com" },
    { n: "Hotel Utsav", t: "Hotel", a: "Circular Road", p: "9415006000", e: "mr.rakesgagarwal11@gmail.com" },
    {
      n: "Yogesh Palace",
      t: "Guesthouse",
      a: "Subhash Nagar",
      p: "9415562314",
      e: "kshitijpathakboi@gmail.com",
    },
    {
      n: "Divine In Banquet Hall",
      t: "Inn",
      a: "Bilgram Road",
      p: "9415175649",
      e: "drajayasthanahnh@gmail.com",
    },
    { n: "Hotel Siddhartha", t: "Hotel", a: "Nagheta Road", p: "9839848626", e: "hotelsiddhartha@gmail.com" },
  ];

  const ERAS = [
    {
      y: "Legend",
      t: "Prahlad and Holika",
      d: "Hiranyakashyap’s city of Haridrohi is where the Holika story is set, at what is now Prahlad Kund.",
      p: "prahlad",
      legend: true,
    },
    {
      y: "Legend",
      t: "Rama at Hatya Haran",
      d: "After killing Ravana, Rama is said to have bathed in this lake to wash away the sin.",
      p: "hatya",
      legend: true,
    },
    {
      y: "1600s",
      t: "Hardoi Baba’s temple",
      d: "The temple near Prahlad Ghat goes up, about four centuries ago.",
      p: "baba",
    },
    {
      y: "1680",
      t: "Shahabad is founded",
      d: "Nawab Diler Khan, an Afghan officer of Shah Jahan, founds the town and builds its Jama Masjid and his own tomb.",
      p: "diler",
    },
    {
      y: "1770",
      t: "A geographer passes through",
      d: "Joseph Tiefenthaler finds Shahabad’s brick palace standing like a fortress, with towers and a covered colonnade.",
      p: "diler",
    },
    {
      y: "1857",
      t: "Ruiya Garhi holds the line",
      d: "Raja Narpati Singh’s forces push back British attacks on Hardoi until he falls in the fifth battle.",
      p: "narpati",
    },
    {
      y: "1886",
      t: "A clock tower is planned",
      d: "On 16 February, at celebrations for Queen Victoria’s enthronement, Hardoi plans its Ghanta Ghar.",
      p: "victoria",
    },
    {
      y: "1949",
      t: "Baba Mandir is renovated",
      d: "The old temple of Hardoi Baba, with its courtyard peepal, is rebuilt.",
      p: "baba",
    },
    {
      y: "1960",
      t: "The bells go quiet",
      d: "The clock from Britain, once heard five miles away, stops working around 1959–60.",
      p: "victoria",
    },
    {
      y: "1990",
      t: "Sandi becomes a sanctuary",
      d: "Dahar Jheel and its wetlands are protected for local wildlife and migratory birds.",
      p: "sandi",
    },
  ];

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTH_FULL = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const EVENTS = [
    {
      m: [6, 7],
      k: "fest",
      t: "Sawan fair at Sankat Haran",
      d: "Through the month of Sawan the Shiva temple at Sakaha fills with Kanwariyas and devotees.",
      p: "sankat",
    },
    {
      m: [10],
      k: "bird",
      t: "The first birds arrive",
      d: "Migratory flocks start landing on Dahar Jheel at the start of winter.",
      p: "sandi",
    },
    {
      m: [11, 0, 1],
      k: "bird",
      t: "Peak season at Sandi",
      d: "December to February is the best time to see the sanctuary’s winter birds.",
      p: "sandi",
    },
    {
      m: [1, 2],
      k: "fest",
      t: "Holi in Prahlad’s town",
      d: "The festival’s Holika story is set right here, at Prahlad Kund.",
      p: "prahlad",
    },
  ];

  const CITIES = [
    { n: "Sitapur", road: 72, b: 70 },
    { n: "Lucknow", road: 110, rail: 102, b: 120 },
    { n: "Unnao", road: 110, b: 148 },
    { n: "Kanpur", road: 140, b: 176 },
    { n: "Bareilly", road: 142, b: 326 },
    { n: "New Delhi", road: 394, rail: 394, b: 292 },
  ];

  window.HARDOI_DATA = {
    IMG,
    COLORS,
    KIND_LABEL,
    PLACES,
    HERO,
    STAYS,
    ERAS,
    MONTHS,
    MONTH_FULL,
    EVENTS,
    CITIES,
  };
})();
