export const UPDATE_CATEGORIES = [
  "Happy Customers",
  "Bespoke Pieces",
  "Boutique Moments",
] as const;

export type UpdateCategory = (typeof UPDATE_CATEGORIES)[number];

export interface UpdatePost {
  id: string;
  title: string;
  caption: string;
  category: UpdateCategory;
  image: string;
  date: string;
  location: string;
  featured?: boolean;
}

export const DEFAULT_UPDATES: UpdatePost[] = [
  {
    id: "update-01",
    title: "Evening Showcase at Galle Fort",
    caption:
      "Warm smiles inside our Lighthouse Street boutique after selecting a signature handcrafted Ceylon gemstone piece.",
    category: "Happy Customers",
    image: "/images/updates/customer-01.webp",
    date: "October 2024",
    location: "Galle Fort",
    featured: true,
  },
  {
    id: "update-02",
    title: "Handpicked Sapphire & Gold Moment",
    caption:
      "Celebrating a memorable consultation and bespoke jewellery handover with visiting collectors at our showroom.",
    category: "Bespoke Pieces",
    image: "/images/updates/customer-02.webp",
    date: "October 2024",
    location: "Galle Fort",
    featured: true,
  },
  {
    id: "update-03",
    title: "Timeless Memory on Lighthouse Street",
    caption:
      "Every visit to Devasurendra becomes a story carried home — thank you for trusting our family craft since 1971.",
    category: "Boutique Moments",
    image: "/images/updates/customer-03.webp",
    date: "October 2024",
    location: "Galle Fort",
    featured: true,
  },
  {
    id: "update-04",
    title: "A Treasured Keepsake Chosen",
    caption:
      "Delighted clients stepping out with a newly fitted fine jewellery creation from our Galle Fort collection.",
    category: "Happy Customers",
    image: "/images/updates/customer-04.jpg",
    date: "September 2024",
    location: "Galle Fort",
  },
  {
    id: "update-05",
    title: "Personal Gemstone Guidance",
    caption:
      "Sharing heritage Sri Lankan gemmology and helping guests discover a stone that speaks to their occasion.",
    category: "Boutique Moments",
    image: "/images/updates/customer-05.jpg",
    date: "September 2024",
    location: "Galle Fort",
  },
  {
    id: "update-06",
    title: "Crafted for a Special Occasion",
    caption:
      "Another happy client wearing a custom-finished piece, inspected and certified before presentation.",
    category: "Bespoke Pieces",
    image: "/images/updates/customer-06.jpg",
    date: "September 2024",
    location: "Galle Fort",
  },
  {
    id: "update-07",
    title: "Welcoming Friends from Afar",
    caption:
      "Travellers exploring Galle Fort stop by our boutique to experience authentic craftsmanship and personal care.",
    category: "Happy Customers",
    image: "/images/updates/customer-07.jpg",
    date: "September 2024",
    location: "Galle Fort",
  },
  {
    id: "update-08",
    title: "Final Fitting & Presentation",
    caption:
      "Precision sizing and a gleaming final polish — moments that make our workshop pride shine.",
    category: "Bespoke Pieces",
    image: "/images/updates/customer-08.jpg",
    date: "September 2024",
    location: "Galle Fort",
  },
  {
    id: "update-09",
    title: "Stories Shared Across Generations",
    caption:
      "Honoured to welcome returning guests and new faces seeking honest advice and heirloom-grade jewellery.",
    category: "Happy Customers",
    image: "/images/updates/customer-09.jpg",
    date: "September 2024",
    location: "Galle Fort",
  },
  {
    id: "update-10",
    title: "Ceylon Brilliance in Hand",
    caption:
      "A closer look at a joyful handover after matching natural gemstones with handcrafted 18k and 22k settings.",
    category: "Bespoke Pieces",
    image: "/images/updates/customer-10.jpg",
    date: "August 2024",
    location: "Galle Fort",
  },
  {
    id: "update-11",
    title: "Afternoon Boutique Visit",
    caption:
      "Grateful for the kind energy and conversations shared around our showroom counter on Lighthouse Street.",
    category: "Boutique Moments",
    image: "/images/updates/customer-11.jpg",
    date: "August 2024",
    location: "Galle Fort",
  },
  {
    id: "update-12",
    title: "Celebrating a Meaningful Milestone",
    caption:
      "From engagement pieces to travel keepsakes, each smile reminds us why we craft every detail by hand.",
    category: "Happy Customers",
    image: "/images/updates/customer-12.jpg",
    date: "August 2024",
    location: "Galle Fort",
  },
  {
    id: "update-13",
    title: "From Selection to Forever",
    caption:
      "Guests celebrating their chosen Sri Lankan gemstone creation with our master jewellers.",
    category: "Happy Customers",
    image: "/images/updates/customer-13.jpg",
    date: "August 2024",
    location: "Galle Fort",
  },
  {
    id: "update-14",
    title: "Atelier Hospitality & Trust",
    caption:
      "A warm portrait with clients after completing a bespoke design consultation in Galle Fort.",
    category: "Boutique Moments",
    image: "/images/updates/customer-14.jpg",
    date: "August 2024",
    location: "Galle Fort",
  },
  {
    id: "update-15",
    title: "Certified Authentic, Worn with Joy",
    caption:
      "Every piece leaves our doors with complete documentation, a lifetime guarantee, and our warmest wishes.",
    category: "Bespoke Pieces",
    image: "/images/updates/customer-15.jpg",
    date: "August 2024",
    location: "Galle Fort",
  },
  {
    id: "update-16",
    title: "Group Visit at Devasurendra",
    caption:
      "Sharing a memorable group visit at our historic Galle Fort showroom — thank you for making DGJ part of your journey.",
    category: "Happy Customers",
    image: "/images/updates/customer-16.jpg",
    date: "August 2024",
    location: "Galle Fort",
  },
];
