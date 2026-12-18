/**
 * ROYAL CAR ACCESSORIES (RACEX) — Official Catalogue Selection (18 Curated Products)
 * Sourced directly from ACC CATLOGUE.pdf with verified names, catalogue prices,
 * specifications, variants, and vehicle compatibility.
 * Merged cleanly with live backend SKUs from `GET /api/v1/products` without duplication.
 */

window.HUNTERZ_PRODUCTS = [];

window.HUNTERZ_LEGACY_IMAGE_MAP = {
  "/products/alloy-wheels.png": "assets/images/products/alloy-wheels-17-flowform.jpg",
  "/products/seat-covers.png": "assets/images/products/interior-nappa-seat-covers.jpg",
  "/products/ambient-light.png": "assets/images/products/led-projector-fog-kit.jpg",
  "/products/android-stereo.png": "assets/images/products/speaker-pioneer-ts-a1670f.png",
  "/products/dash-camera.png": "assets/images/products/dashcam-70mai-a400.png",
  "/products/floor-mats.png": "assets/images/products/acoustic-soundproofing-kit.jpg",
  "/services/paint-protection-film.png": "assets/images/services/ppf.jpg",
  "/services/ceramic-coating.png": "assets/images/services/ceramic.jpg"
};

window.RACEX_CATALOGUE_SEED = [
  // ---- LED Headlight Bulbs (2) ----
  {
    id: "racex-x1-led-6000k",
    slug: "racex-x1-led-headlight-6000k",
    name: "RACEX X1 Series 220W LED Headlight — 6000K Pure White",
    brand: "RACEX",
    category: "LED Headlight Bulbs",
    summary: "220W Pure White 6000K · 24,000 Lumens · IP67 Waterproof · 2-Year Warranty",
    description:
      "High-performance RACEX X1 Series LED headlight conversion bulb pair producing 24,000 Lumens at 6000K Pure White with a 25,000-hour lifespan, DC 9–32V operating range and IP67 waterproof construction.",
    price: 1099900,
    mrpPaise: 1099900,
    stock: 12,
    featured: true,
    recommended: false,
    variants: ["6000K Pure White"],
    specs: ["Power: 220 Watts", "Color Temp: 6000K Pure White", "Output: 24,000 Lumens", "Lifespan: 25,000 Hours", "Waterproof: IP67 · DC 9–32V", "Warranty: 2 Years"],
    compatibility: "Multi-socket car headlight housings (verified at fitment)",
    images: ["assets/images/catalogue/led-headlight-6000k.png"]
  },
  {
    id: "racex-x1-led-4500k",
    slug: "racex-x1-led-headlight-4500k",
    name: "RACEX X1 Series 220W LED Headlight — 4500K Warm White",
    brand: "RACEX",
    category: "LED Headlight Bulbs",
    summary: "220W Warm White 4500K · 24,000 Lumens · IP67 All-Weather · 2-Year Warranty",
    description:
      "RACEX X1 Series 4500K Warm White LED headlight bulb kit engineered for enhanced wet-road & fog visibility with 24,000 Lumens output, IP67 protection and 2-year warranty.",
    price: 1099900,
    mrpPaise: 1099900,
    stock: 10,
    featured: false,
    recommended: false,
    variants: ["4500K Warm White"],
    specs: ["Power: 220 Watts", "Color Temp: 4500K Warm White", "Output: 24,000 Lumens", "Lifespan: 25,000 Hours", "Waterproof: IP67 · DC 9–32V", "Warranty: 2 Years"],
    compatibility: "Multi-socket car headlight housings (verified at fitment)",
    images: ["assets/images/catalogue/led-headlight-4500k.png"]
  },

  // ---- LED Projectors (3) ----
  {
    id: "racex-biled-tricolour-3in",
    slug: "racex-3-inch-tri-colour-bi-led-projector",
    name: "RACEX 3\" Tri-Colour Bi-LED Projector",
    brand: "RACEX",
    category: "LED Projectors",
    summary: "3-Inch Tri-Colour Lens · 6000K · 300m Range · IP68 · Hi-Low Beam",
    description:
      "RACEX 3-inch Tri-Colour Bi-LED projector kit with switchable White, Yellow and Warm White output, 300m beam throw, IP68 water resistance, high-speed active cooling and intelligent driver control.",
    price: 1499000,
    mrpPaise: 1499000,
    stock: 8,
    featured: true,
    recommended: false,
    variants: ["White / Yellow / Warm White Tri-Colour"],
    specs: ["Lens Size: 3 Inches", "Color Temp: 6000K Tri-Colour", "Beam Range: 300m", "Beam Mode: Hi-Low Beam", "Protection: IP68 Water Resistant"],
    compatibility: "Universal 3-inch projector retrofit & fog mounts",
    images: ["assets/images/catalogue/biled-tri-colour.jpg"]
  },
  {
    id: "racex-biled-double-laser-tri",
    slug: "racex-3-inch-double-laser-tri-colour-bi-led",
    name: "RACEX 3\" Double Laser Tri-Colour Bi-LED Projector",
    brand: "RACEX",
    category: "LED Projectors",
    summary: "Double Laser Bi-LED · White/Yellow/Warm White · 300m Throw · IP68",
    description:
      "Dual-laser assisted 3-inch Tri-Colour Bi-LED projector lens delivering White, Yellow and Warm White beams up to 300m with IP68 weather sealing and precision cut-off optics.",
    price: 1699000,
    mrpPaise: 1699000,
    stock: 6,
    featured: false,
    recommended: true,
    variants: ["White / Yellow / Warm White"],
    specs: ["Optics: 3\" Double Laser Bi-LED", "Color Temp: 6000K / Tri-Colour", "Range: 300m", "Beam: Hi-Low with High-Speed Cooling", "Rating: IP68 Water Resistant"],
    compatibility: "Car projector headlight & fog housing upgrades",
    images: ["assets/images/catalogue/biled-double-laser-tri.jpg"]
  },
  {
    id: "racex-biled-single-3in",
    slug: "racex-3-inch-single-colour-bi-led-projector",
    name: "RACEX 3\" Single Colour Bi-LED Projector",
    brand: "RACEX",
    category: "LED Projectors",
    summary: "3-Inch Single Colour 6000K · 300m Range · IP68 · Hi-Low Beam",
    description:
      "RACEX 3-inch Single Colour Bi-LED projector engineered for sharp low-beam cut-off and powerful 6000K high-beam distance illumination up to 300m with IP68 water resistance.",
    price: 1349000,
    mrpPaise: 1349000,
    stock: 9,
    featured: false,
    recommended: false,
    variants: ["6000K Single Colour"],
    specs: ["Lens Size: 3 Inches", "Color Temp: 6000K", "Beam Range: 300m", "Mode: Hi-Low Beam", "Protection: IP68 Water Resistant"],
    compatibility: "Car projector retrofit installations",
    images: ["assets/images/catalogue/biled-single-colour.jpg"]
  },

  // ---- Android Systems (2) ----
  {
    id: "racex-android-x1-4-64",
    slug: "racex-x1-android-system-4gb-64gb",
    name: "RACEX X1 Series 4GB+64GB Car Android System",
    brand: "RACEX",
    category: "Android Systems",
    summary: "4GB RAM · 64GB ROM · Apple CarPlay & Android Auto · Wi-Fi & GPS",
    description:
      "RACEX X1 Series touchscreen infotainment head unit powered by Japanese technology with 4GB RAM, 64GB storage, licensed Wireless Apple CarPlay and Android Auto, GPS navigation, Wi-Fi and rear-camera support.",
    price: 1500000,
    mrpPaise: 1500000,
    stock: 7,
    featured: true,
    recommended: false,
    variants: ["4GB RAM / 64GB ROM"],
    specs: ["Memory: 4GB RAM / 64GB ROM", "Connectivity: Wireless Apple CarPlay & Android Auto", "Built-in: Wi-Fi, Bluetooth, GPS Navigation", "Warranty: 2-Year Guarantee"],
    compatibility: "Fits 9\" / 10\" vehicle-specific RACEX fascia frames",
    images: ["assets/images/catalogue/android-4-64.png"]
  },
  {
    id: "racex-android-x1-2-32",
    slug: "racex-x1-android-system-2gb-32gb",
    name: "RACEX X1 Series 2GB+32GB Car Android System",
    brand: "RACEX",
    category: "Android Systems",
    summary: "2GB RAM · 32GB ROM · Apple CarPlay & Android Auto · GPS & Bluetooth",
    description:
      "RACEX X1 Series smart infotainment display with 2GB RAM, 32GB ROM, Apple CarPlay & Android Auto support, GPS navigation, Wi-Fi internet access and Bluetooth calling.",
    price: 1000000,
    mrpPaise: 1000000,
    stock: 11,
    featured: false,
    recommended: false,
    variants: ["2GB RAM / 32GB ROM"],
    specs: ["Memory: 2GB RAM / 32GB ROM", "Integration: Apple CarPlay & Android Auto", "Features: Wi-Fi, Bluetooth, GPS Navigation", "Warranty: 2-Year Guarantee"],
    compatibility: "Fits 9\" / 10\" vehicle-specific RACEX fascia frames",
    images: ["assets/images/catalogue/android-2-32.jpg"]
  },

  // ---- Android Frames (3) ----
  {
    id: "racex-frame-creta-2020",
    slug: "racex-glossy-android-frame-creta-2020",
    name: "RACEX 9\" Glossy Android Frame — Hyundai Creta (2020)",
    brand: "RACEX",
    category: "Android Frames",
    summary: "OEM-Fit 9\" Glossy Fascia Frame + Harness · Part PM-HY-CRT-20-020",
    description:
      "Factory-finish 9-inch glossy dashboard fascia frame complete with plug-and-play power coupler harness tailored for the Hyundai Creta (2020).",
    price: 180000,
    mrpPaise: 180000,
    stock: 14,
    featured: false,
    recommended: true,
    variants: ["9-Inch Glossy Black"],
    specs: ["Part No: PM-HY-CRT-20-020", "Screen Size: 9 Inch", "Includes: Dashboard Frame & Wiring Coupler"],
    compatibility: "Verified Fit: Hyundai Creta (2020)",
    images: ["assets/images/catalogue/frame-creta-2020.png"]
  },
  {
    id: "racex-frame-swift-dzire-2018",
    slug: "racex-glossy-android-frame-swift-dzire-2018",
    name: "RACEX 9\" Glossy Android Frame — Swift / Dzire (2018)",
    brand: "RACEX",
    category: "Android Frames",
    summary: "OEM-Fit 9\" Glossy Fascia Frame + Harness · Part PM-MS-SWF-DZR-18-003",
    description:
      "Precision-moulded 9-inch stereo installation fascia frame with wiring socket designed for Maruti Suzuki Swift and Dzire (2018 models).",
    price: 175000,
    mrpPaise: 175000,
    stock: 16,
    featured: false,
    recommended: false,
    variants: ["9-Inch Matte/Glossy OEM Match"],
    specs: ["Part No: PM-MS-SWF-DZR-18-003", "Screen Size: 9 Inch", "Includes: Fascia Frame & Power Socket Harness"],
    compatibility: "Verified Fit: Maruti Suzuki Swift / Dzire (2018)",
    images: ["assets/images/catalogue/frame-swift-dzire-2018.png"]
  },
  {
    id: "racex-frame-thar-2020",
    slug: "racex-glossy-android-frame-thar-2020",
    name: "RACEX 9\" Glossy Android Frame — Mahindra Thar (2020+)",
    brand: "RACEX",
    category: "Android Frames",
    summary: "OEM-Fit 9\" Glossy Fascia Frame + Harness · Part PM-MH-THR-20-014",
    description:
      "Heavy-duty 9-inch dashboard stereo bezel frame with dedicated power harness tailored cleanly for the Mahindra Thar (2020+).",
    price: 185000,
    mrpPaise: 185000,
    stock: 12,
    featured: false,
    recommended: false,
    variants: ["9-Inch Black OEM Finish"],
    specs: ["Part No: PM-MH-THR-20-014", "Screen Size: 9 Inch", "Includes: Frame & Plug-and-Play Harness"],
    compatibility: "Verified Fit: Mahindra Thar (2020+)",
    images: ["assets/images/catalogue/frame-thar-2020.png"]
  },

  // ---- Car Glass Films (2) ----
  {
    id: "racex-film-rxc-5yr",
    slug: "racex-rxc-performance-glass-film-5yr",
    name: "RACEX RXC Performance Glass Film (5-Year)",
    brand: "RACEX",
    category: "Car Glass Films",
    summary: "99% UVR · 89% IRR · Variants RXC 80 & RXC 50 · 5-Year Warranty",
    description:
      "RACEX RXC ceramic heat-rejection automotive window film offering 99% UV rejection and 89% infrared heat rejection across RXC 80 and RXC 50 shade grades (medium car package).",
    price: 750000,
    mrpPaise: 750000,
    stock: 15,
    featured: false,
    recommended: true,
    variants: ["RXC 80 (76% VLT, 51% TSER)", "RXC 50 (50% VLT, 59% TSER)"],
    specs: ["UV Rejection (UVR): 99%", "IR Rejection (IRR): 89%", "TSER: 51% (RXC 80) / 59% (RXC 50)", "Warranty: 5 Years", "Coverage: Medium Car Set"],
    compatibility: "Hatchbacks & Sedans (Medium Car catalogue specification)",
    images: ["assets/images/catalogue/film-rxc-5yr.png"]
  },
  {
    id: "racex-film-rxg-3yr",
    slug: "racex-rxg-performance-glass-film-3yr",
    name: "RACEX RXG Performance Glass Film (3-Year)",
    brand: "RACEX",
    category: "Car Glass Films",
    summary: "99% UVR · Variants RXG 70 & RXG 50 · 3-Year Warranty",
    description:
      "RACEX RXG performance window glazing film blocking 99% harmful UV rays with balanced solar energy rejection across RXG 70 and RXG 50 variants (medium car package).",
    price: 550000,
    mrpPaise: 550000,
    stock: 18,
    featured: false,
    recommended: false,
    variants: ["RXG 70 (70% VLT, 54% IRR, 42% TSER)", "RXG 50 (51% VLT, 47% IRR, 50% TSER)"],
    specs: ["UV Rejection (UVR): 99%", "IR Rejection: 54% (RXG 70) / 47% (RXG 50)", "TSER: 42% / 50%", "Warranty: 3 Years"],
    compatibility: "Hatchbacks & Sedans (Medium Car catalogue specification)",
    images: ["assets/images/catalogue/film-rxg-3yr.png"]
  },

  // ---- Car Speakers (3) ----
  {
    id: "racex-speaker-3way",
    slug: "racex-3-way-components-speaker-system",
    name: "RACEX 3-Way Components Speaker System (120W RMS)",
    brand: "RACEX",
    category: "Car Speakers",
    summary: "6.5\" Glass Fibre Woofers · 3\" Mid-Range · 25mm Tweeters · Crossovers",
    description:
      "Flagship RACEX 3-Way component audio system featuring dual 6.5\" Glass Fibre Cone woofers (120W RMS), dual 3\" mid-range drivers (80W RMS), 25mm silk-dome tweeters (20W RMS) and 12dB crossovers.",
    price: 1750000,
    mrpPaise: 1750000,
    stock: 5,
    featured: true,
    recommended: false,
    variants: ["3-Way Full System (Pair)"],
    specs: ["Woofer: 6.5\" (166.5mm), 120W RMS, 89 dB", "Mid Range: 3\" (89mm), 80W RMS, 83 dB", "Tweeter: 25mm, 20W RMS, 88 dB", "Crossover: 146 × 96 × 39mm · 12 dB Slope", "Impedance: 4 Ohm"],
    compatibility: "Vehicles with 6.5\" door speaker mounts + A-pillar/dash mids",
    images: ["assets/images/catalogue/speaker-3way-components.jpg"]
  },
  {
    id: "racex-speaker-2way-62c",
    slug: "racex-model-62c-2-way-component-speakers",
    name: "RACEX Model 62C 2-Way Component Speakers (100W RMS)",
    brand: "RACEX",
    category: "Car Speakers",
    summary: "Model 62C · 6.5\" Glass Fibre Woofer · 25mm Tweeters · 12dB Crossovers",
    description:
      "RACEX Model 62C 2-Way component speaker kit with 100W RMS 6.5\" Glass Fibre Cone woofers, 25mm tweeters and 12dB passive crossover networks.",
    price: 800000,
    mrpPaise: 800000,
    stock: 9,
    featured: false,
    recommended: false,
    variants: ["Model 62C (6.5\" Component Set)"],
    specs: ["Output Power: 100W RMS (Woofer) / 20W RMS (Tweeter)", "Cone: 6.5\" Glass Fibre · Butyl Rubber Surround", "Sensitivity: 89 dB · Impedance: 4 Ohm", "Frequency: 65 – 13,000 Hz (Woofer) / 1350 – 20,000 Hz (Tweeter)"],
    compatibility: "Standard 6.5\" car door speaker openings",
    images: ["assets/images/catalogue/speaker-2way-62c.jpg"]
  },
  {
    id: "racex-speaker-2way-60c",
    slug: "racex-model-60c-2-way-coaxial-speakers",
    name: "RACEX Model 60C 2-Way Coaxial Speakers (100W RMS)",
    brand: "RACEX",
    category: "Car Speakers",
    summary: "Model 60C · 6.5\" Coaxial · Silk Dome Tweeter · 100W RMS · 4 Ohms",
    description:
      "RACEX Model 60C 6.5-inch (165mm) 2-way coaxial door speakers with integrated Silk Dome tweeter, 100W RMS output power and 100–20,000 Hz response.",
    price: 450000,
    mrpPaise: 450000,
    stock: 14,
    featured: false,
    recommended: true,
    variants: ["Model 60C (6.5\" Coaxial Pair)"],
    specs: ["Size: 6.5\" (165mm) Coaxial", "Power: 100W RMS · 4 Ohms", "Tweeter: Integrated Silk Dome", "Response: 100 – 20,000 Hz · Sensitivity: 83 dB"],
    compatibility: "Direct-fit 6.5\" front and rear car door doors",
    images: ["assets/images/catalogue/speaker-2way-60c.jpg"]
  },

  // ---- Horns (1) ----
  {
    id: "racex-horn-118db",
    slug: "racex-118db-dual-tone-auto-horn",
    name: "RACEX 118dB Dual-Tone Auto Horn Set (12V)",
    brand: "RACEX",
    category: "Horns",
    summary: "118dB(A) · 400Hz / 500Hz Dual Tone · E9 Approved · 3-Year Warranty",
    description:
      "E9-certified RACEX 12V Dual-Tone Snail Auto Horn pair rated at 118dB(A) across 400Hz/500Hz frequencies with water & dust proof housing and 3-year warranty.",
    price: 300000,
    mrpPaise: 300000,
    stock: 20,
    featured: false,
    recommended: false,
    variants: ["400Hz / 500Hz Dual-Tone Pair"],
    specs: ["Voltage: 12V · 80mm Horn", "Frequencies: 400Hz Low / 500Hz High", "Loudness: 118dB(A) · E9 Approved", "Weatherproofing: Water & Dust Proof · 3-Year Warranty"],
    compatibility: "Universal 12V passenger cars & SUVs",
    images: ["assets/images/catalogue/horn-auto-118db.jpg"]
  },

  // ---- Headrests & Cushions (2) ----
  {
    id: "racex-neck-headrest-set",
    slug: "racex-neck-headrest-pillow-set",
    name: "RACEX Suede Neck Head Rest Set (Pair)",
    brand: "RACEX",
    category: "Headrests & Cushions",
    summary: "Contoured Memory Support · Set of 2 · 5 Interior Colour Finishes",
    description:
      "Ergonomic contours stitched with signature RACEX branding in soft suede upholstery, sold as a matched pair for front or rear cabin headrests.",
    price: 80000,
    mrpPaise: 80000,
    stock: 24,
    featured: false,
    recommended: false,
    variants: ["Black", "Beige", "Grey", "Brown", "Tan"],
    specs: ["Pack: Set of 2 Neck Pillows", "Finish: Soft-Touch Quilted Suede", "Colours: Black, Beige, Grey, Brown, Tan"],
    compatibility: "Universal elastic strap fitment on car headrests",
    images: ["assets/images/catalogue/pillow-neck-set.png"]
  },
  {
    id: "racex-seat-cushion-set",
    slug: "racex-seat-cushion-set-pair",
    name: "RACEX Ergonomic Seat Cushion Set (Pair)",
    brand: "RACEX",
    category: "Headrests & Cushions",
    summary: "Pressure-Relief Seat Base Cushions · Set of 2 · 5 Suede Finishes",
    description:
      "RACEX ergonomic coccyx-cutout seat cushions designed to reduce long-drive fatigue, supplied as a matched pair across five interior shades.",
    price: 120000,
    mrpPaise: 120000,
    stock: 18,
    featured: false,
    recommended: false,
    variants: ["Black", "Beige", "Tan", "Grey", "Brown"],
    specs: ["Pack: Set of 2 Seat Cushions", "Design: Contoured Coccyx Relief Cutout", "Colours: Black, Beige, Tan, Grey, Brown"],
    compatibility: "Universal fit for hatchback, sedan & SUV front seats",
    images: ["assets/images/catalogue/pillow-cushion-set.png"]
  }
];
