/**
 * ROYAL CAR ACCESSORIES — Store Product Catalogue
 * Prices are in integer paise internally (e.g. ₹24,999 = 2499900) and include 18% GST.
 * TODO: Confirm every product's price, stock count, and real product photo before launch.
 */

window.HUNTERZ_PRODUCTS = [
  {
    id: "alloy-wheels-17-flowform",
    name: "Flow-Form Multi-Spoke Alloy Wheels (Set of 4, 17\")",
    brand: "ROYAL CAR ACCESSORIES",
    category: "Alloy wheels & tyres",
    mrpPaise: 2999900,
    pricePaise: 2499900,
    description: "Machined diamond-cut gloss-black flow-formed alloy wheels (set of 4) engineered for hatchbacks and sedans with balanced stance and studio fitment.",
    image: "assets/images/products/alloy-wheels-17-flowform.jpg",
    stock: 6,
    featured: true,
    isAudio: false
  },
  {
    id: "alloy-wheels-black-suv-18",
    name: "Matte Black 4×4 Deep-Lip Alloy Wheels (Set of 4, 18\")",
    brand: "ROYAL CAR ACCESSORIES",
    category: "Alloy wheels & tyres",
    mrpPaise: 4600000,
    pricePaise: 3999900,
    description: "Heavy-duty 6-spoke satin matte-black SUV & pickup alloy wheel set (18-inch) with beadlock-style perimeter bolts for Thar, Hilux and Fortuner builds.",
    image: "assets/images/products/alloy-wheels-black-suv-18.jpg",
    stock: 4,
    featured: false,
    isAudio: false
  },
  {
    id: "tyre-all-terrain-265",
    name: "All-Terrain Performance Tyres (Set of 4)",
    brand: "ROYAL CAR ACCESSORIES",
    category: "Alloy wheels & tyres",
    mrpPaise: 3300000,
    pricePaise: 2850000,
    description: "Set of 4 reinforced all-terrain radial tyres with deep self-cleaning shoulder blocks for confident wet grip, highway quietness and trail durability.",
    image: "assets/images/products/tyre-all-terrain-265.jpg",
    stock: 5,
    featured: false,
    isAudio: false
  },
  {
    id: "thar-front-grille-led-kit",
    name: "Mahindra Thar Matte Armour Grille & LED DRL Kit",
    brand: "ROYAL CAR ACCESSORIES",
    category: "4×4 & Thar mods",
    mrpPaise: 1750000,
    pricePaise: 1450000,
    description: "Direct-fit matte-black honeycomb 7-slot off-road front grille for Mahindra Thar featuring integrated high-output white LED DRL bars and plug-and-play wiring.",
    image: "assets/images/products/thar-front-grille-led-kit.jpg",
    stock: 5,
    featured: true,
    isAudio: false
  },
  {
    id: "led-projector-fog-kit",
    name: "Bi-LED 3\" Projector Fog Lamp & Relay Harness Kit",
    brand: "ROYAL CAR ACCESSORIES",
    category: "4×4 & Thar mods",
    mrpPaise: 699900,
    pricePaise: 549900,
    description: "Pair of waterproof IP68 3-inch Bi-LED dual-beam projector fog pods in finned black aluminium housing for wide, crisp highway and fog illumination.",
    image: "assets/images/products/led-projector-fog-kit.jpg",
    stock: 9,
    featured: false,
    isAudio: false
  },
  {
    id: "speaker-pioneer-ts-a1670f",
    name: "Pioneer TS-A1670F 6.5\" 3-Way Coaxial Speakers",
    brand: "Pioneer",
    category: "Audio & electronics",
    mrpPaise: 650000,
    pricePaise: 450000,
    description: "6.5-inch 3-way coaxial speaker pair rated at 320W peak (70W RMS) with carbon and mica reinforced IMPP cone for clean mids and crisp highs.",
    image: "assets/images/products/speaker-pioneer-ts-a1670f.png",
    stock: 8,
    featured: true,
    isAudio: true
  },
  {
    id: "speaker-audison-apk-165",
    name: "Audison Prima APK 165 6.5\" Component Speaker Kit",
    brand: "Audison",
    category: "Audio & electronics",
    mrpPaise: 2600000,
    pricePaise: 2200000,
    description: "Two-way 6.5-inch component system (300W peak / 100W RMS) with Tetolon dome tweeters and dedicated crossovers engineered for OEM upgrades.",
    image: "assets/images/products/speaker-audison-apk-165.jpg",
    stock: 3,
    featured: false,
    isAudio: true
  },
  {
    id: "dashcam-70mai-a400",
    name: "70mai Dash Cam A400 (Front + Rear, 2K)",
    brand: "70mai",
    category: "Audio & electronics",
    mrpPaise: 1099900,
    pricePaise: 849900,
    description: "Dual-channel 2K QHD front and 1080p rear dash cam with 145° wide angle, F2.0 night vision and 24-hour parking surveillance support.",
    image: "assets/images/products/dashcam-70mai-a400.png",
    stock: 6,
    featured: false,
    isAudio: false
  },
  {
    id: "interior-nappa-seat-covers",
    name: "Custom Nappa Leatherette Seat Cover Set (5-Seater)",
    brand: "ROYAL CAR ACCESSORIES",
    category: "Interior & car care",
    mrpPaise: 1250000,
    pricePaise: 999900,
    description: "Tailored perforated black Nappa leatherette bucket-fit seat cover kit with burnt-orange diamond quilting and side-airbag compatible stitching.",
    image: "assets/images/products/interior-nappa-seat-covers.jpg",
    stock: 5,
    featured: true,
    isAudio: false
  },
  {
    id: "acoustic-soundproofing-kit",
    name: "4-Door Acoustic Butyl Sound Proofing Damping Kit (10 Sheets)",
    brand: "ROYAL CAR ACCESSORIES",
    category: "Interior & car care",
    mrpPaise: 799900,
    pricePaise: 649900,
    description: "High-density multi-layer butyl rubber and aluminium foil damping sheets with installation roller to cut road noise and tighten door speaker bass.",
    image: "assets/images/products/acoustic-soundproofing-kit.jpg",
    stock: 7,
    featured: false,
    isAudio: false
  },
  {
    id: "care-meguiars-gold-class-473",
    name: "Meguiar's Gold Class Car Wash Shampoo & Conditioner, 473 ml",
    brand: "Meguiar's",
    category: "Interior & car care",
    mrpPaise: 149900,
    pricePaise: 119900,
    description: "Rich, pH-balanced foaming shampoo and conditioner that lifts road grime gently while preserving PPF, wax and ceramic sealants.",
    image: "assets/images/products/care-meguiars-gold-class-473.jpg",
    stock: 10,
    featured: false,
    isAudio: false
  },
  {
    id: "utility-bergmann-typhoon-inflator",
    name: "Bergmann Typhoon Digital Tyre Inflator, 12 V",
    brand: "Bergmann",
    category: "Alloy wheels & tyres",
    mrpPaise: 280000,
    pricePaise: 219900,
    description: "Heavy-duty metal-cylinder 12 V digital tyre inflator with auto shut-off, backlit PSI gauge and braided hose for highway and off-road pressure checks.",
    image: "assets/images/products/utility-bergmann-typhoon-inflator.jpg",
    stock: 8,
    featured: false,
    isAudio: false
  }
];
