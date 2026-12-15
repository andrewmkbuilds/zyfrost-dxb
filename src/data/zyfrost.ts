export interface DetailFeature {
  id: string;
  index: string;
  title: string;
  description: string;
  icon: "crystal" | "orbit" | "relief" | "chain" | "division";
  focusPoint: { x: number; y: number };
}

export interface PieceView {
  id: string;
  label: string;
  objectPosition: string;
  scale: number;
  videoTime?: number;
  filter?: string;
}

export interface ArchivePiece {
  id: string;
  index: string;
  edition: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  mediaType: "image" | "video";
  src: string;
  poster?: string;
  tags: [string, string];
  description: string;
  views: [PieceView, PieceView, PieceView, PieceView];
}

export interface CraftLayer {
  id: string;
  index: string;
  title: string;
  description: string;
  icon: "surface" | "lattice" | "core" | "substrate" | "base";
  accentColor: string;
}

export interface FaqItem {
  id: string;
  index: string;
  question: string;
  answer: string;
}

export const BRAND = {
  name: "ZYFROST",
  handle: "@ZYFROST.DXB",
  instagramUrl: "https://www.instagram.com/zyfrost.dxb/",
  location: "DUBAI, UAE",
  division: "FROZEN DIVISION",
  established: "EST. 2000",
  tagline: "STREETWEAR MFG.",
} as const;

export const NAV_LINKS = [
  { label: "ARCHIVE", href: "#collections" },
  { label: "COLLECTIONS", href: "#collections", hasDropdown: true },
  { label: "CRAFT", href: "#craft" },
  { label: "ABOUT", href: "#details" },
] as const;

export const DETAIL_FEATURES: DetailFeature[] = [
  {
    id: "pave-crystal",
    index: "01",
    title: "PAVÉ CRYSTAL FINISH",
    description:
      "DENSE STONE-SET DETAILING ACROSS EVERY LETTERFORM, ORBITAL HALO AND TAPERED BAIL.",
    icon: "crystal",
    focusPoint: { x: 50, y: 54 },
  },
  {
    id: "orbital-star",
    index: "02",
    title: "ORBITAL STAR GEOMETRY",
    description:
      "SWEEPING METALLIC RING ANCHORED BY FOUR-POINT STAR ACCENTS FRAMING THE SIGNATURE WORDMARK.",
    icon: "orbit",
    focusPoint: { x: 66, y: 40 },
  },
  {
    id: "sculpted-chrome",
    index: "03",
    title: "SCULPTED CHROME RELIEF",
    description:
      "RAZOR-SHARP BEVELLED CONTOURS AND MIRRORED SURFACES BUILT TO COMMAND AMBIENT LIGHT.",
    icon: "relief",
    focusPoint: { x: 34, y: 58 },
  },
  {
    id: "rope-chain",
    index: "04",
    title: "TWISTED ROPE CHAIN",
    description:
      "INTERLOCKING METALLIC CHAIN ARCHITECTURE SUSPENDING THE CENTERPIECE IN BALANCED SYMMETRY.",
    icon: "chain",
    focusPoint: { x: 50, y: 20 },
  },
  {
    id: "frozen-division",
    index: "05",
    title: "FROZEN DIVISION IDENTITY",
    description:
      "SIGNATURE EMBLEM UNITING ZYFROST STREETWEAR HERITAGE WITH ELEVATED VISUAL FORM.",
    icon: "division",
    focusPoint: { x: 52, y: 66 },
  },
];

export const ARCHIVE_PIECES: ArchivePiece[] = [
  {
    id: "orbital-pendant-studio",
    index: "01",
    edition: "ED. 01",
    title: "ORBITAL PENDANT STUDIO",
    shortTitle: "ORBITAL PENDANT",
    subtitle: "FRONT ELEVATION // STUDIO CAPTURE",
    mediaType: "image",
    src: "/media/zyfrost-pendant.webp",
    tags: ["PAVÉ FINISH", "ORBITAL RING"],
    description:
      "PRIMARY STUDIO ELEVATION OF THE ZYFROST ORBITAL PENDANT SUSPENDED ON A TWISTED ROPE CHAIN, ISOLATED AGAINST PURE OBSIDIAN.",
    views: [
      {
        id: "full",
        label: "FULL ELEVATION",
        objectPosition: "50% 50%",
        scale: 1,
      },
      {
        id: "bail",
        label: "TAPERED BAIL & CHAIN",
        objectPosition: "50% 18%",
        scale: 1.55,
      },
      {
        id: "crest",
        label: "ZY CREST DETAIL",
        objectPosition: "22% 58%",
        scale: 1.75,
      },
      {
        id: "stars",
        label: "ORBITAL STAR ACCENTS",
        objectPosition: "76% 52%",
        scale: 1.65,
      },
    ],
  },
  {
    id: "kinetic-orbit-film",
    index: "02",
    edition: "ED. 02",
    title: "KINETIC ORBIT 360° FILM",
    shortTitle: "KINETIC ORBIT",
    subtitle: "360° MOTION // CAMPAIGN REEL",
    mediaType: "video",
    src: "/media/zyfrost-hero.mp4",
    poster: "/media/zyfrost-pendant.webp",
    tags: ["360° MOTION", "CAMPAIGN FILM"],
    description:
      "CONTINUOUS 360-DEGREE CAMPAIGN MOTION STUDY CAPTURING SPECULAR LIGHT TRAVELLING ACROSS THE SCULPTED ZYFROST PENDANT.",
    views: [
      {
        id: "loop",
        label: "CONTINUOUS LOOP",
        objectPosition: "50% 50%",
        scale: 1.06,
        videoTime: 1.4,
      },
      {
        id: "macro",
        label: "MACRO BEVEL OPEN",
        objectPosition: "50% 50%",
        scale: 1.25,
        videoTime: 0.15,
      },
      {
        id: "elevation",
        label: "FULL ELEVATION",
        objectPosition: "50% 50%",
        scale: 1.02,
        videoTime: 3.4,
      },
      {
        id: "profile",
        label: "EDGE PROFILE",
        objectPosition: "50% 50%",
        scale: 1.15,
        videoTime: 5.05,
      },
    ],
  },
  {
    id: "facet-macro-study",
    index: "03",
    edition: "ED. 03",
    title: "FACET MACRO LIGHT STUDY",
    shortTitle: "FACET MACRO",
    subtitle: "OPTICAL RELIEF // MACRO FOCUS",
    mediaType: "image",
    src: "/media/zyfrost-pendant.webp",
    tags: ["MACRO RELIEF", "HIGH SPECULAR"],
    description:
      "HIGH-MAGNIFICATION DETAIL STUDY FOCUSING ON THE CRYSTAL PAVÉ GEOMETRY, RAZOR BEVELS AND MIRRORED CHROME EDGES.",
    views: [
      {
        id: "wordmark",
        label: "FROST RELIEF",
        objectPosition: "52% 56%",
        scale: 1.85,
        filter: "contrast(1.12) brightness(1.04)",
      },
      {
        id: "lower-star",
        label: "LOWER STAR POINT",
        objectPosition: "34% 76%",
        scale: 2.1,
        filter: "contrast(1.14) brightness(1.06)",
      },
      {
        id: "upper-ring",
        label: "UPPER ORBITAL ARC",
        objectPosition: "68% 36%",
        scale: 2.0,
        filter: "contrast(1.1) brightness(1.05)",
      },
      {
        id: "bail-macro",
        label: "BAIL PAVÉ GRID",
        objectPosition: "50% 27%",
        scale: 2.25,
        filter: "contrast(1.15) brightness(1.03)",
      },
    ],
  },
  {
    id: "frozen-division-emblem",
    index: "04",
    edition: "ED. 04",
    title: "FROZEN DIVISION EMBLEM",
    shortTitle: "FROZEN EMBLEM",
    subtitle: "STREETWEAR MFG. // EST. 2000",
    mediaType: "image",
    src: "/media/zyfrost-wordmark.png",
    tags: ["EST. 2000", "STREETWEAR MFG."],
    description:
      "OFFICIAL DISTRESSED ZYFROST GRAPHIC IDENTITY WRAPPED IN BARBED WIRE WITH DRIP CONTOURS AND FROZEN DIVISION STAMP.",
    views: [
      {
        id: "full-mark",
        label: "FULL WORDMARK",
        objectPosition: "50% 50%",
        scale: 0.94,
      },
      {
        id: "stamp",
        label: "DIVISION STAMP",
        objectPosition: "64% 68%",
        scale: 1.9,
      },
      {
        id: "wire",
        label: "BARBED DETAIL",
        objectPosition: "28% 52%",
        scale: 1.75,
      },
      {
        id: "terminal",
        label: "SPARKLE TERMINAL",
        objectPosition: "78% 48%",
        scale: 1.7,
      },
    ],
  },
];

export const CRAFT_LAYERS: CraftLayer[] = [
  {
    id: "crystal-pave",
    index: "01",
    title: "CRYSTAL PAVÉ SURFACE",
    description:
      "MULTI-FACETED TOP PLANE BUILT TO CATCH AND FRACTURE AMBIENT LIGHT FROM EVERY VIEWING ANGLE.",
    icon: "surface",
    accentColor: "#B7D5FF",
  },
  {
    id: "orbital-lattice",
    index: "02",
    title: "ORBITAL MICRO-LATTICE",
    description:
      "PRECISION STRUCTURAL MATRIX ALIGNING EACH CONTOUR, STAR POINT AND SYMMETRICAL EDGE.",
    icon: "lattice",
    accentColor: "#93B4F5",
  },
  {
    id: "chrome-core",
    index: "03",
    title: "SCULPTED CHROME CORE",
    description:
      "BEVELLED METALLIC DEPTH GIVING ARCHITECTURAL VOLUME, WEIGHT AND IRIDESCENT PRESENCE.",
    icon: "core",
    accentColor: "#7C8DF0",
  },
  {
    id: "specular-substrate",
    index: "04",
    title: "REFRACTIVE SUBSTRATE",
    description:
      "SMOKED OPTICAL BOUNDARY AMPLIFYING CONTRAST AND COOL SPECULAR SHEEN ACROSS THE SILHOUETTE.",
    icon: "substrate",
    accentColor: "#A6C2E8",
  },
  {
    id: "frozen-baseplate",
    index: "05",
    title: "PRECISION BASEPLATE",
    description:
      "GROUNDED MONOLITHIC FOUNDATION UNITING THE FROZEN DIVISION IDENTITY IN LASTING BALANCE.",
    icon: "base",
    accentColor: "#D8E4F8",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "what-is-zyfrost",
    index: "01",
    question: "WHAT IS ZYFROST?",
    answer:
      "ZYFROST IS AN INDEPENDENT STREETWEAR AND VISUAL IDENTITY HOUSE — STREETWEAR MFG., FROZEN DIVISION, EST. 2000 — BASED IN DUBAI.",
  },
  {
    id: "campaign-focus",
    index: "02",
    question: "WHAT IS FEATURED IN THIS CAMPAIGN?",
    answer:
      "THIS INTERACTIVE ARCHIVE SHOWCASES THE SIGNATURE ZYFROST ORBITAL PENDANT IN 360-DEGREE MOTION, HIGH-CONTRAST STUDIO PHOTOGRAPHY AND THE OFFICIAL FROZEN DIVISION EMBLEM.",
  },
  {
    id: "how-to-inquire",
    index: "03",
    question: "HOW DO I INQUIRE ABOUT A PIECE?",
    answer:
      "ADD ANY ARCHIVE STUDY TO YOUR SELECTION DRAWER AND REACH OUT DIRECTLY VIA @ZYFROST.DXB ON INSTAGRAM FOR AVAILABILITY AND RELEASE INFORMATION.",
  },
  {
    id: "upcoming-drops",
    index: "04",
    question: "WHERE ARE NEW DROPS ANNOUNCED?",
    answer:
      "FUTURE RELEASES, VISUAL CAMPAIGNS AND LIMITED ARCHIVE EDITIONS ARE ANNOUNCED FIRST THROUGH @ZYFROST.DXB AND OUR DROP NOTIFICATION LIST.",
  },
  {
    id: "follow-division",
    index: "05",
    question: "HOW CAN I CONNECT WITH FROZEN DIVISION?",
    answer:
      "FOLLOW @ZYFROST.DXB ON INSTAGRAM OR REGISTER YOUR EMAIL IN THE FOOTER TO RECEIVE DIRECT UPDATES AHEAD OF UPCOMING DROPS.",
  },
];
