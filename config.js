/**
 * ROYAL CAR ACCESSORIES — Site & Store Configuration
 * All section heights, frame paths/counts, services, pricing, coupons,
 * shipping rules, payment demo config, and contact details live here.
 */

window.HUNTERZ_CONFIG = {
  api: {
    baseUrl: "/api/v1",
    fallbackBaseUrl: "http://localhost:4000/api/v1"
  },

  brand: {
    name: "ROYAL CAR ACCESSORIES",
    shortName: "ROYAL CAR ACCESSORIES",
    tagline: "Car Accessories · Vijayawada",
    logoPath: "assets/logo/racex-logo.png?v=20261218q",
    copyright: "Copyright © 2026 ROYAL CAR ACCESSORIES."
  },

  // Header mega-menu configuration with explicit verified manufacturer logos & unique model vehicle images.
  // Backend prices & dynamic SKUs are read live from the store catalogue (STORE.getProducts()) at render time.
  navigation: {
    productCategories: [
      { label: "Android Systems", category: "Android Systems", collectionDesc: "X1 Series QLED car Android stereos in 4GB+64GB and 2GB+32GB configurations with CarPlay & Android Auto.", icon: "android", query: "Android", aliases: ["android system", "car android", "android player"] },
      { label: "LED Headlight Bulbs", category: "LED Headlight Bulbs", collectionDesc: "X1 Series 220W 24,000-lumen IP67 LED headlight bulb pairs in 6000K Pure White and 4500K Warm White.", icon: "bulb", query: "LED Headlight", aliases: ["led headlight", "headlight bulb"] },
      { label: "LED Projectors", category: "LED Projectors", collectionDesc: "3-inch Bi-LED and Double-Laser Tri-Colour projector lenses with 300m throw and IP68 weather sealing.", icon: "projector", query: "Projector", aliases: ["projector", "bi-led", "biled"] },
      { label: "Glass Films", category: "Car Glass Films", collectionDesc: "RXC (5-year) & RXG (3-year) automotive heat-rejection window films blocking 99% UV and up to 89% IR rays.", icon: "film", query: "Glass Film", aliases: ["glass film", "sun film", "tint", "rxc", "rxg"] },
      { label: "Car Speakers", category: "Car Speakers", collectionDesc: "120W RMS 3-Way and 100W RMS 2-Way Model 62C / 60C glass-fibre cone component and coaxial car speakers.", icon: "speaker", query: "Speaker", aliases: ["speaker", "coaxial", "component"] },
      { label: "Car Mats", category: "Car Mats", collectionDesc: "7D, 5D, 3D, boot mats and tailored cabin floor protection fitted at our studio on model-specific enquiry.", icon: "mats", query: "Mat", aliases: ["car mat", "floor mat", "boot mat", "7d mat", "5d mat", "3d mat", "custom-fit mat", "7d", "5d", "3d", "mats"] },
      { label: "Steering Accessories", category: "Steering Accessories", collectionDesc: "Custom leather, sport-contour and OEM-matched steering wheel wraps fitted cleanly at our Vijayawada studio.", icon: "steering", query: "Steering", aliases: ["steering", "steering wheel cover", "steering cover", "leather steering", "sport steering"] },
      { label: "Pillows & Headrests", category: "Headrests & Cushions", collectionDesc: "RACEX contoured suede neck headrest pairs and ergonomic coccyx seat cushions in five interior shades.", icon: "pillow", query: "Headrest", aliases: ["headrest", "head rest", "neck rest", "pillow", "cushion", "lumbar"] }
    ],
    seatCoverOptions: [
      {
        id: "racing-black-red",
        name: "Racing Sport Nappa",
        material: "Perforated Nappa Leather",
        color: "Obsidian Black / Racing Red",
        image: "assets/images/seat-covers/seat-black-red.jpg"
      },
      {
        id: "saddle-tan-quilted",
        name: "Executive Diamond Quilt",
        material: "Soft-Touch Nappa Leather",
        color: "Saddle Tan",
        image: "assets/images/seat-covers/seat-tan-diamond.jpg"
      },
      {
        id: "dual-tone-sport",
        name: "Dual-Tone Track Edition",
        material: "Leatherette & Suede Insert",
        color: "Charcoal Black / Silver White",
        image: "assets/images/seat-covers/seat-dual-tone.jpg"
      },
      {
        id: "champagne-luxury",
        name: "Signature Luxury Quilt",
        material: "Breathable Art Leather",
        color: "Champagne Beige / Charcoal Piping",
        image: "assets/images/seat-covers/seat-beige-luxury.jpg"
      }
    ],
    seatCoverMakes: [
      {
        id: "honda",
        name: "Honda",
        officialLogo: "assets/images/makes/honda.svg",
        models: [
          { modelName: "City", vehicleImage: "assets/images/vehicles/honda-city.jpg", bodyType: "sedan", compatibleSeatCoverProducts: ["racing-black-red", "saddle-tan-quilted", "dual-tone-sport", "champagne-luxury"] },
          { modelName: "Amaze", vehicleImage: "assets/images/vehicles/honda-amaze.jpg", bodyType: "sedan", compatibleSeatCoverProducts: ["racing-black-red", "saddle-tan-quilted", "dual-tone-sport", "champagne-luxury"] },
          { modelName: "Elevate", vehicleImage: "assets/images/vehicles/honda-elevate.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["saddle-tan-quilted", "racing-black-red", "dual-tone-sport", "champagne-luxury"] },
          { modelName: "WR-V", vehicleImage: "assets/images/vehicles/honda-wr-v.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "BR-V", vehicleImage: "assets/images/vehicles/honda-br-v.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["saddle-tan-quilted", "champagne-luxury", "racing-black-red", "dual-tone-sport"] },
          { modelName: "Jazz", vehicleImage: "assets/images/vehicles/honda-jazz.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["dual-tone-sport", "racing-black-red", "saddle-tan-quilted", "champagne-luxury"] }
        ]
      },
      {
        id: "tata",
        name: "Tata",
        officialLogo: "assets/images/makes/tata.svg",
        models: [
          { modelName: "Nexon", vehicleImage: "assets/images/vehicles/tata-nexon.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Punch", vehicleImage: "assets/images/vehicles/tata-punch.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Altroz", vehicleImage: "assets/images/vehicles/tata-altroz.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Tiago", vehicleImage: "assets/images/vehicles/tata-tiago.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["dual-tone-sport", "racing-black-red", "champagne-luxury", "saddle-tan-quilted"] },
          { modelName: "Harrier", vehicleImage: "assets/images/vehicles/tata-harrier.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["saddle-tan-quilted", "racing-black-red", "champagne-luxury", "dual-tone-sport"] },
          { modelName: "Safari", vehicleImage: "assets/images/vehicles/tata-safari.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["champagne-luxury", "saddle-tan-quilted", "racing-black-red", "dual-tone-sport"] },
          { modelName: "Tigor", vehicleImage: "assets/images/vehicles/tata-tigor.jpg", bodyType: "sedan", compatibleSeatCoverProducts: ["racing-black-red", "saddle-tan-quilted", "dual-tone-sport", "champagne-luxury"] }
        ]
      },
      {
        id: "maruti-suzuki",
        name: "Maruti Suzuki",
        officialLogo: "assets/images/makes/maruti-suzuki.svg",
        models: [
          { modelName: "Swift", vehicleImage: "assets/images/vehicles/maruti-swift.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Baleno", vehicleImage: "assets/images/vehicles/maruti-baleno.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["dual-tone-sport", "racing-black-red", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Brezza", vehicleImage: "assets/images/vehicles/maruti-brezza.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "saddle-tan-quilted", "dual-tone-sport", "champagne-luxury"] },
          { modelName: "Dzire", vehicleImage: "assets/images/vehicles/maruti-dzire.jpg", bodyType: "sedan", compatibleSeatCoverProducts: ["champagne-luxury", "saddle-tan-quilted", "dual-tone-sport", "racing-black-red"] },
          { modelName: "Ertiga", vehicleImage: "assets/images/vehicles/maruti-ertiga.jpg", bodyType: "mpv", compatibleSeatCoverProducts: ["champagne-luxury", "saddle-tan-quilted", "dual-tone-sport", "racing-black-red"] },
          { modelName: "Fronx", vehicleImage: "assets/images/vehicles/maruti-fronx.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Wagon R", vehicleImage: "assets/images/vehicles/maruti-wagon-r.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["dual-tone-sport", "champagne-luxury", "saddle-tan-quilted", "racing-black-red"] },
          { modelName: "Alto K10", vehicleImage: "assets/images/vehicles/maruti-alto-k10.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["dual-tone-sport", "racing-black-red", "champagne-luxury", "saddle-tan-quilted"] }
        ]
      },
      {
        id: "toyota",
        name: "Toyota",
        officialLogo: "assets/images/makes/toyota.svg",
        models: [
          { modelName: "Innova Crysta", vehicleImage: "assets/images/vehicles/toyota-innova-crysta.jpg", bodyType: "mpv", compatibleSeatCoverProducts: ["saddle-tan-quilted", "champagne-luxury", "dual-tone-sport", "racing-black-red"] },
          { modelName: "Innova Hycross", vehicleImage: "assets/images/vehicles/toyota-innova-hycross.jpg", bodyType: "mpv", compatibleSeatCoverProducts: ["champagne-luxury", "saddle-tan-quilted", "dual-tone-sport", "racing-black-red"] },
          { modelName: "Fortuner", vehicleImage: "assets/images/vehicles/toyota-fortuner.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["saddle-tan-quilted", "racing-black-red", "champagne-luxury", "dual-tone-sport"] },
          { modelName: "Glanza", vehicleImage: "assets/images/vehicles/toyota-glanza.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["dual-tone-sport", "racing-black-red", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Urban Cruiser Hyryder", vehicleImage: "assets/images/vehicles/toyota-hyryder.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["saddle-tan-quilted", "racing-black-red", "dual-tone-sport", "champagne-luxury"] }
        ]
      },
      {
        id: "mahindra",
        name: "Mahindra",
        officialLogo: "assets/images/makes/mahindra.png",
        models: [
          { modelName: "Thar", vehicleImage: "assets/images/vehicles/mahindra-thar.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["racing-black-red", "saddle-tan-quilted", "dual-tone-sport", "champagne-luxury"] },
          { modelName: "Scorpio N", vehicleImage: "assets/images/vehicles/mahindra-scorpio-n.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["saddle-tan-quilted", "racing-black-red", "champagne-luxury", "dual-tone-sport"] },
          { modelName: "Scorpio Classic", vehicleImage: "assets/images/vehicles/mahindra-scorpio-classic.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["saddle-tan-quilted", "champagne-luxury", "racing-black-red", "dual-tone-sport"] },
          { modelName: "XUV700", vehicleImage: "assets/images/vehicles/mahindra-xuv700.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["champagne-luxury", "saddle-tan-quilted", "racing-black-red", "dual-tone-sport"] },
          { modelName: "XUV 3XO", vehicleImage: "assets/images/vehicles/mahindra-xuv-3xo.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Bolero", vehicleImage: "assets/images/vehicles/mahindra-bolero.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["saddle-tan-quilted", "racing-black-red", "dual-tone-sport", "champagne-luxury"] }
        ]
      },
      {
        id: "hyundai",
        name: "Hyundai",
        officialLogo: "assets/images/makes/hyundai.svg",
        models: [
          { modelName: "Creta", vehicleImage: "assets/images/vehicles/hyundai-creta.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["dual-tone-sport", "saddle-tan-quilted", "racing-black-red", "champagne-luxury"] },
          { modelName: "Venue", vehicleImage: "assets/images/vehicles/hyundai-venue.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "i20", vehicleImage: "assets/images/vehicles/hyundai-i20.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Verna", vehicleImage: "assets/images/vehicles/hyundai-verna.jpg", bodyType: "sedan", compatibleSeatCoverProducts: ["champagne-luxury", "racing-black-red", "saddle-tan-quilted", "dual-tone-sport"] },
          { modelName: "Grand i10 Nios", vehicleImage: "assets/images/vehicles/hyundai-grand-i10-nios.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["dual-tone-sport", "racing-black-red", "champagne-luxury", "saddle-tan-quilted"] },
          { modelName: "Exter", vehicleImage: "assets/images/vehicles/hyundai-exter.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Alcazar", vehicleImage: "assets/images/vehicles/hyundai-alcazar.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["saddle-tan-quilted", "champagne-luxury", "racing-black-red", "dual-tone-sport"] }
        ]
      },
      {
        id: "kia",
        name: "Kia",
        officialLogo: "assets/images/makes/kia.svg",
        models: [
          { modelName: "Seltos", vehicleImage: "assets/images/vehicles/kia-seltos.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "saddle-tan-quilted", "dual-tone-sport", "champagne-luxury"] },
          { modelName: "Sonet", vehicleImage: "assets/images/vehicles/kia-sonet.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Carens", vehicleImage: "assets/images/vehicles/kia-carens.jpg", bodyType: "mpv", compatibleSeatCoverProducts: ["champagne-luxury", "saddle-tan-quilted", "dual-tone-sport", "racing-black-red"] },
          { modelName: "Carnival", vehicleImage: "assets/images/vehicles/kia-carnival.jpg", bodyType: "mpv", compatibleSeatCoverProducts: ["champagne-luxury", "saddle-tan-quilted", "dual-tone-sport", "racing-black-red"] }
        ]
      },
      {
        id: "skoda",
        name: "Skoda",
        officialLogo: "assets/images/makes/skoda.svg",
        models: [
          { modelName: "Slavia", vehicleImage: "assets/images/vehicles/skoda-slavia.jpg", bodyType: "sedan", compatibleSeatCoverProducts: ["saddle-tan-quilted", "racing-black-red", "champagne-luxury", "dual-tone-sport"] },
          { modelName: "Kushaq", vehicleImage: "assets/images/vehicles/skoda-kushaq.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "saddle-tan-quilted", "dual-tone-sport", "champagne-luxury"] },
          { modelName: "Kylaq", vehicleImage: "assets/images/vehicles/skoda-kylaq.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["dual-tone-sport", "racing-black-red", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Superb", vehicleImage: "assets/images/vehicles/skoda-superb.jpg", bodyType: "sedan", compatibleSeatCoverProducts: ["champagne-luxury", "saddle-tan-quilted", "dual-tone-sport", "racing-black-red"] }
        ]
      },
      {
        id: "volkswagen",
        name: "Volkswagen",
        officialLogo: "assets/images/makes/volkswagen.svg",
        models: [
          { modelName: "Polo", vehicleImage: "assets/images/vehicles/vw-polo.jpg", bodyType: "hatch", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Virtus", vehicleImage: "assets/images/vehicles/vw-virtus.jpg", bodyType: "sedan", compatibleSeatCoverProducts: ["racing-black-red", "saddle-tan-quilted", "dual-tone-sport", "champagne-luxury"] },
          { modelName: "Taigun", vehicleImage: "assets/images/vehicles/vw-taigun.jpg", bodyType: "csuv", compatibleSeatCoverProducts: ["racing-black-red", "dual-tone-sport", "saddle-tan-quilted", "champagne-luxury"] },
          { modelName: "Tiguan", vehicleImage: "assets/images/vehicles/vw-tiguan.jpg", bodyType: "suv", compatibleSeatCoverProducts: ["champagne-luxury", "saddle-tan-quilted", "dual-tone-sport", "racing-black-red"] }
        ]
      }
    ]
  },

  // Scroll-scrubbed frame sequences (prepared in Step 1)
  frames: {
    mobileBreakpoint: 768,
    preloadBatchHero: 40, // Load hero frames 1..40 before revealing home page
    hero: {
      count: 384,
      clips: [
        { dir: "f2", count: 96, prefix: "ezgif-frame-", pad: 3, ext: "jpg" },
        { dir: "f3", count: 96, prefix: "ezgif-frame-", pad: 3, ext: "jpg" },
        { dir: "f4", count: 96, prefix: "ezgif-frame-", pad: 3, ext: "jpg" },
        { dir: "f5", count: 96, prefix: "ezgif-frame-", pad: 3, ext: "jpg" }
      ]
    },
    dismantle: {
      count: 94,
      desktopDir: "assets/frames/dismantle",
      mobileDir: "assets/frames/dismantle-mobile",
      prefix: "frame_",
      pad: 4,
      ext: "webp",
      // Verified against dismantle/frame_0001.webp (assembled) -> frame_0094.webp (exploded)
      reverse: false
    }
  },

  // Pinned section heights & chapter scroll ranges (0..1)
  sections: {
    heroHeightVh: 600,
    dismantleHeightVh: 350,
    heroFadeOutStart: 0.95,
    heroChapters: [
      { id: "01", start: 0.00, end: 0.12 },
      { id: "02", start: 0.22, end: 0.40 },
      { id: "03", start: 0.50, end: 0.68 },
      { id: "04", start: 0.80, end: 1.00 }
    ],
    // Dismantle callouts appear sequentially after 70% progress
    dismantleCalloutsStart: 0.70,
    // Coordinates are percentages of the rendered wheel frame canvas (desktop stage)
    dismantleCallouts: [
      {
        id: "tyre",
        label: "TYRE",
        text: "Premium tyres, fitted and balanced",
        dotX: 15,
        dotY: 58,
        labelX: 5,
        labelY: 82
      },
      {
        id: "alloy",
        label: "ALLOY",
        text: "Alloy wheels in sizes and finishes for your car",
        dotX: 56,
        dotY: 24,
        labelX: 46,
        labelY: 11
      },
      {
        id: "brakes",
        label: "BRAKES",
        text: "Disc and caliper upgrades",
        dotX: 88,
        dotY: 46,
        labelX: 73,
        labelY: 21
      },
      {
        id: "alignment",
        label: "ALIGNMENT",
        text: "Precision wheel alignment after every fitting",
        dotX: 70,
        dotY: 50,
        labelX: 66,
        labelY: 82
      }
    ]
  },

  // Official ROYAL CAR ACCESSORIES shopfront photograph
  images: {
    shopfront: "assets/images/royal-shopfront.jpg?v=20261216c"
  },

  // All 13 studio services (01-08 featured in hover accordion, 09-13 in "And more" list)
  services: [
    {
      num: "01",
      id: "ppf",
      featured: true,
      name: "Paint Protection Film (PPF)",
      category: "PROTECTION",
      description: "Self-healing film against scratches, stone chips and fading.",
      startingFrom: "from ₹55,000",
      suits: "ALL VEHICLES",
      // Studio service photo
      image: "assets/images/services/ppf.jpg?v=20261217a",
      alt: "Paint protection film being applied at ROYAL CAR ACCESSORIES"
    },
    {
      num: "02",
      id: "ceramic",
      featured: true,
      name: "Ceramic Coating",
      category: "PROTECTION",
      description: "Long-lasting gloss and hydrophobic protection.",
      startingFrom: "from ₹12,000",
      suits: "NEW & USED CARS",
      // Studio service photo
      image: "assets/images/services/ceramic.jpg?v=20261217a",
      alt: "Ceramic coating application on paintwork at ROYAL CAR ACCESSORIES"
    },
    {
      num: "03",
      id: "alloys",
      featured: true,
      name: "Alloy Wheels & Tyres",
      category: "STYLE & PERFORMANCE",
      description: "Premium wheels and tyres with fitting and wheel alignment.",
      startingFrom: "from ₹20,000",
      suits: "HATCH · SEDAN · SUV",
      // Studio service photo
      image: "assets/images/services/alloys.jpg?v=20261217a",
      alt: "Alloy wheels display wall at ROYAL CAR ACCESSORIES"
    },
    {
      num: "04",
      id: "4x4",
      featured: true,
      name: "4×4 Modification",
      category: "OFF-ROAD",
      description: "Suspension, bumpers, lighting and off-road upgrades.",
      startingFrom: "from ₹60,000",
      suits: "4×4 & PICKUPS",
      // Studio service photo
      image: "assets/images/services/4x4.jpg?v=20261217a",
      alt: "Modified 4x4 pickup built by ROYAL CAR ACCESSORIES"
    },
    {
      num: "05",
      id: "interior",
      featured: true,
      name: "Interior Upgrades",
      category: "COMFORT",
      description: "Seat covers, steering and cabin customization.",
      startingFrom: "from ₹8,000",
      suits: "CUSTOM CABINS",
      // Studio service photo
      image: "assets/images/services/interior.jpg?v=20261217a",
      alt: "Custom leather interior and steering upgrade at ROYAL CAR ACCESSORIES"
    },
    {
      num: "06",
      id: "accessories",
      featured: true,
      name: "Car Accessories",
      category: "ACCESSORIES",
      description: "Everyday and premium accessories.",
      startingFrom: "from ₹500",
      suits: "ALL MAKES",
      // Studio service photo
      image: "assets/images/services/accessories.jpg?v=20261217a",
      alt: "Automotive accessories installed at ROYAL CAR ACCESSORIES",
      shopLink: "#/shop",
      shopLinkLabel: "Shop accessories online →"
    },
    {
      num: "07",
      id: "thar",
      featured: true,
      name: "Thar Mods",
      category: "CUSTOM BUILDS",
      description: "Complete customization packages for the Mahindra Thar.",
      startingFrom: "from ₹30,000",
      suits: "MAHINDRA THAR",
      // Studio service photo
      image: "assets/images/services/thar.jpg?v=20261217a",
      alt: "Black modified Mahindra Thar customized at ROYAL CAR ACCESSORIES"
    },
    {
      num: "08",
      id: "soundproofing",
      featured: true,
      name: "Sound Proofing",
      category: "COMFORT",
      description: "Insulation for a quieter, calmer cabin.",
      startingFrom: "from ₹10,000",
      suits: "DOORS & CABIN",
      // Studio service photo
      image: "assets/images/services/soundproofing.jpg?v=20261217a",
      alt: "Acoustic sound proofing insulation installed at ROYAL CAR ACCESSORIES"
    },
    {
      num: "09",
      id: "audio",
      featured: false,
      name: "Premium Car Audio",
      category: "AUDIO",
      description: "Speakers, amplifiers, subwoofers and head units from Pioneer, Hertz, Blaupunkt and Audison.",
      startingFrom: "from ₹15,000",
      suits: "ALL VEHICLES"
    },
    {
      num: "10",
      id: "lighting",
      featured: false,
      name: "Lighting Upgrades",
      category: "LIGHTING",
      description: "Headlight, fog light and accent lighting for better visibility and style.",
      startingFrom: "from ₹3,000",
      suits: "ALL VEHICLES"
    },
    {
      num: "11",
      id: "alignment",
      featured: false,
      name: "Wheel Alignment",
      category: "PRECISION",
      description: "Computerised alignment and balancing for straight, even wear.",
      startingFrom: "from ₹800",
      suits: "ALL VEHICLES"
    },
    {
      num: "12",
      id: "performance",
      featured: false,
      name: "Performance Upgrades",
      category: "PERFORMANCE",
      description: "Intake, exhaust and tuning upgrades, recommended per vehicle.",
      startingFrom: "on enquiry",
      suits: "BY VEHICLE"
    },
    {
      num: "13",
      id: "detailing",
      featured: false,
      name: "Car Detailing",
      category: "DETAILING",
      description: "Deep interior and exterior cleaning, polish and finishing.",
      startingFrom: "from ₹2,500",
      suits: "ALL VEHICLES"
    }
  ],

  // Pricing table (TODO: confirm real rates before launch)
  pricing: [
    // TODO: confirm real rates
    { service: "Paint Protection Film (full body)", hatchSedan: "from ₹55,000", suvPickup: "from ₹85,000" },
    { service: "Ceramic Coating", hatchSedan: "from ₹12,000", suvPickup: "from ₹18,000" },
    { service: "Alloy Wheels (set of 4)", hatchSedan: "from ₹20,000", suvPickup: "from ₹40,000" },
    { service: "Tyres (set of 4)", hatchSedan: "from ₹18,000", suvPickup: "from ₹32,000" },
    { service: "Wheel Alignment & Balancing", hatchSedan: "from ₹800", suvPickup: "from ₹1,200" },
    { service: "4×4 Modification", hatchSedan: "from ₹25,000", suvPickup: "from ₹60,000" },
    { service: "Interior Upgrades (seat covers)", hatchSedan: "from ₹8,000", suvPickup: "from ₹15,000" },
    { service: "Car Accessories", hatchSedan: "from ₹500", suvPickup: "from ₹500" },
    { service: "Premium Car Audio System", hatchSedan: "from ₹15,000", suvPickup: "from ₹25,000" },
    { service: "Lighting Upgrades", hatchSedan: "from ₹3,000", suvPickup: "from ₹5,000" },
    { service: "Performance Upgrades", hatchSedan: "on enquiry", suvPickup: "on enquiry" },
    { service: "Car Detailing", hatchSedan: "from ₹2,500", suvPickup: "from ₹4,000" },
    { service: "Thar Mods package", hatchSedan: "not applicable", suvPickup: "from ₹30,000" },
    { service: "Sound Proofing (full cabin)", hatchSedan: "from ₹10,000", suvPickup: "from ₹18,000" }
  ],

  // Real studio contact details
  contact: {
    phoneDisplay: "9912438876",
    phoneTel: "+919912438876",
    whatsappNumber: "919912438876",
    email: "",
    address: "#2B, Near Old Andhra Hospital, Prakasam Road, Governerpet, Vijayawada-520002, Andhra Pradesh.",
    cityTag: "VIJAYAWADA · ANDHRA PRADESH",
    // TODO: add the opening time and weekly days once confirmed
    hours: "Open · Closes 9 PM",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Royal+Car+Accessories,+2B,+Near+Old+Andhra+Hospital,+Prakasam+Road,+Governerpet,+Vijayawada+520002,+Andhra+Pradesh"
  },

  // Online store shipping, GST, coupons & checkout settings
  store: {
    currencySymbol: "₹",
    gstRate: 0.18, // Prices include 18% GST
    shipping: {
      freeAbovePaise: 200000, // Free delivery above ₹2,000
      flatFeePaise: 9900,     // ₹99 delivery below ₹2,000
      pickupFeePaise: 0
    },
    maxQtyPerLine: 10,
    // Set PAYMENT_MODE to "live" after integrating startRealPayment(order) with a backend
    PAYMENT_MODE: "demo",
    // Set DEMO_SIMULATE_FAILURE to true to test the failed payment + "Try again" flow
    DEMO_SIMULATE_FAILURE: false,
    DEMO_PROCESSING_MS: 2000,
    coupons: [
      // TODO: replace sample coupon codes with real promotional codes
      {
        code: "ROYAL10",
        type: "percent",
        value: 10,
        minOrder: 150000,    // ₹1,500 in paise
        maxDiscount: 100000, // ₹1,000 in paise
        expires: "2027-12-31",
        oncePerUser: false,
        requiresLogin: false,
        description: "10% off orders ₹1,500+ (up to ₹1,000)"
      },
      {
        code: "WELCOME5",
        type: "percent",
        value: 5,
        minOrder: 0,
        maxDiscount: 100000,
        expires: "2027-12-31",
        oncePerUser: true,
        requiresLogin: true,
        description: "5% off your first order (account required)"
      },
      {
        code: "FLAT300",
        type: "flat",
        value: 30000,        // ₹300 in paise
        minOrder: 300000,    // ₹3,000 in paise
        maxDiscount: 30000,
        expires: "2027-12-31",
        oncePerUser: false,
        requiresLogin: false,
        description: "Flat ₹300 off orders ₹3,000+"
      }
    ],
    upiApps: ["Google Pay", "PhonePe", "Paytm", "BHIM"],
    popularBanks: [
      "SBI",
      "HDFC Bank",
      "ICICI Bank",
      "Axis Bank",
      "Kotak Mahindra Bank",
      "Canara Bank",
      "Bank of Baroda",
      "Union Bank of India",
      "Indian Bank",
      "Punjab National Bank"
    ],
    otherBanks: [
      "IDFC FIRST Bank",
      "IndusInd Bank",
      "Yes Bank",
      "Federal Bank",
      "Karur Vysya Bank",
      "City Union Bank",
      "Andhra Pragathi Grameena Bank",
      "Central Bank of India",
      "UCO Bank"
    ],
    indianStates: [
      "Andhra Pradesh",
      "Arunachal Pradesh",
      "Assam",
      "Bihar",
      "Chhattisgarh",
      "Goa",
      "Gujarat",
      "Haryana",
      "Himachal Pradesh",
      "Jharkhand",
      "Karnataka",
      "Kerala",
      "Madhya Pradesh",
      "Maharashtra",
      "Manipur",
      "Meghalaya",
      "Mizoram",
      "Nagaland",
      "Odisha",
      "Punjab",
      "Rajasthan",
      "Sikkim",
      "Tamil Nadu",
      "Telangana",
      "Tripura",
      "Uttar Pradesh",
      "Uttarakhand",
      "West Bengal",
      "Andaman and Nicobar Islands",
      "Chandigarh",
      "Dadra and Nagar Haveli and Daman and Diu",
      "Delhi",
      "Jammu and Kashmir",
      "Ladakh",
      "Lakshadweep",
      "Puducherry"
    ]
  }
};
