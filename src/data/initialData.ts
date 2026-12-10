import { DatabaseSchema, LadduProduct } from "@/types";

export const initialProducts: LadduProduct[] = [
  {
    id: "kas-royal-date-almond-pistachio",
    image: "/products/kas-dryfruit-almond-date.jpg",
    name: "Royal Date, Almond & Pistachio Laddu",
    hindiName: "शाही खजूर, बादाम और पिस्ता लड्डू",
    category: "dry-fruits",
    categoryLabel: "Dry Fruits Collection",
    tagline: "Fresh Daily • Dates, Almonds, Cashews & Pistachios",
    description:
      "Handcrafted fresh daily with soft Arabian dates, roasted almonds, cashews, green pistachios, and aromatic cardamom powder. Naturally sweetened with dates and zero refined sugar.",
    ingredients: [
      "Dates",
      "Almonds",
      "Cashews",
      "Pistachios",
      "Cardamom powder",
      "Raisins (if used)",
      "Ghee (if used)",
      "Rose petals (only if used as garnish)"
    ],
    keyBenefits: [
      "Natural sustained energy from dates and whole tree nuts",
      "Rich in Vitamin E, healthy monounsaturated fats, and dietary fiber",
      "Prepared fresh daily in small batches with zero refined sugar",
      "Wholesome everyday nourishment for all generations"
    ],
    targetAudience: ["young-adults", "men", "women", "children", "all"],
    nutrition: {
      servingSize: "1 Laddu (25g)",
      caloriesApprox: 115,
      proteinG: 3.2,
      carbsG: 12.4,
      healthyFatsG: 6.1,
      dietaryFiberG: 2.2,
      sugarG: 8.1,
      sweetenerType: "Natural Dates (Zero Refined Sugar)"
    },
    price: 750,
    weight: "250 g (Fresh Daily Pack)",
    badges: ["Fresh Daily", "Zero Refined Sugar", "Bestseller"],
    inStock: true,
    featured: true,
    chakraTheme: {
      chakraName: "Solar Plexus (Manipura)",
      chakraMeaning: "Vitality, Inner Willpower & Digestive Fire",
      accentColor: "#7C2D12"
    },
    storageInstructions: "Fresh daily batch. Store in an airtight container in a cool, dry place.",
    allergenWarning: "Contains: Almonds, cashews and pistachios (tree nuts). Also contains milk if ghee is used."
  },
  {
    id: "kas-anjeer-walnut-almond",
    image: "/products/kas-dryfruit-cashew-anjeer.jpg",
    name: "Anjeer, Walnut & Almond Laddu",
    hindiName: "अंजीर, अखरोट और बादाम लड्डू",
    category: "dry-fruits",
    categoryLabel: "Dry Fruits Collection",
    tagline: "Fresh Daily • Dried Figs, Walnuts & Almonds",
    description:
      "Prepared fresh daily with sun-dried figs (anjeer), dates, crunchy walnuts, almonds, and fragrant cardamom powder. A rich, naturally sweet source of fiber and plant nutrients.",
    ingredients: [
      "Dried figs (anjeer)",
      "Dates",
      "Almonds",
      "Walnuts",
      "Pistachios (if used)",
      "Cardamom powder",
      "Ghee (if used)"
    ],
    keyBenefits: [
      "Natural dietary fiber from dried figs (anjeer) and dates",
      "Plant-based Omega-3s from walnuts and Vitamin E from almonds",
      "Prepared fresh daily with zero refined sugar or preservatives",
      "Ideal nourishing snack for women, elders, and growing families"
    ],
    targetAudience: ["women", "older-adults", "young-adults", "all"],
    nutrition: {
      servingSize: "1 Laddu (25g)",
      caloriesApprox: 112,
      proteinG: 3.0,
      carbsG: 13.0,
      healthyFatsG: 5.8,
      dietaryFiberG: 2.8,
      sugarG: 8.5,
      sweetenerType: "Dried Figs (Anjeer) & Dates (Zero Refined Sugar)"
    },
    price: 750,
    weight: "250 g (Fresh Daily Pack)",
    badges: ["Fresh Daily", "High Fiber", "Zero Refined Sugar"],
    inStock: true,
    featured: true,
    chakraTheme: {
      chakraName: "Sacral Chakra (Svadhisthana)",
      chakraMeaning: "Nourishment, Vitality & Emotional Balance",
      accentColor: "#3F6212"
    },
    storageInstructions: "Fresh daily batch. Keep sealed in an airtight container in a cool, dry place.",
    allergenWarning: "Contains: Almonds, walnuts and pistachios if used (tree nuts). Also contains milk if ghee is used."
  },
  {
    id: "kas-coconut-cashew-date",
    image: "/products/kas-coconut-cashew-date.jpg",
    name: "Coconut, Cashew & Date Laddu",
    hindiName: "नारियल, काजू और खजूर लड्डू",
    category: "dry-fruits",
    categoryLabel: "Dry Fruits Collection",
    tagline: "Fresh Daily • Desiccated Coconut, Cashews & Dates",
    description:
      "Hand-rolled fresh daily with soft dates, creamy cashews, fine unsweetened desiccated coconut, almonds, and green cardamom powder. Light, comforting, and naturally sweet.",
    ingredients: [
      "Dates",
      "Cashews",
      "Desiccated coconut",
      "Almonds",
      "Cardamom powder",
      "Ghee (if used)"
    ],
    keyBenefits: [
      "Creamy cashew and coconut richness with natural date sweetness",
      "Gentle on digestion and loved by children and elders alike",
      "Prepared fresh daily with zero refined sugar or artificial flavours",
      "Wholesome midday treat for balanced everyday snacking"
    ],
    targetAudience: ["children", "women", "older-adults", "all"],
    nutrition: {
      servingSize: "1 Laddu (25g)",
      caloriesApprox: 118,
      proteinG: 2.7,
      carbsG: 12.8,
      healthyFatsG: 6.5,
      dietaryFiberG: 2.3,
      sugarG: 8.2,
      sweetenerType: "Natural Dates (Zero Refined Sugar)"
    },
    price: 750,
    weight: "250 g (Fresh Daily Pack)",
    badges: ["Fresh Daily", "Zero Refined Sugar", "Kid Friendly"],
    inStock: true,
    featured: true,
    chakraTheme: {
      chakraName: "Heart Chakra (Anahata)",
      chakraMeaning: "Comfort, Gentleness & Light Harmony",
      accentColor: "#0F766E"
    },
    storageInstructions: "Fresh daily batch. Store in a cool, dry airtight container; refrigerate in warm weather.",
    allergenWarning: "Contains: Cashews and almonds (tree nuts). Also contains milk if ghee is used."
  },
  {
    id: "kas-nut-seed-nourishment",
    image: "/products/kas-nut-seed-nourishment.jpg",
    name: "Nut & Seed Nourishment Laddu",
    hindiName: "मेवा और बीज पोषण लड्डू",
    category: "specialty",
    categoryLabel: "Nut & Seed Collection",
    tagline: "Fresh Daily • Almonds, Walnuts, Pumpkin, Sunflower, Sesame & Flax",
    description:
      "Crafted fresh daily with dates, almonds, walnuts, pumpkin seeds, sunflower seeds, sesame seeds, and ground flaxseed. A nutrient-dense crunch of whole nuts and seeds.",
    ingredients: [
      "Dates",
      "Almonds",
      "Walnuts",
      "Pumpkin seeds",
      "Sunflower seeds",
      "Sesame seeds",
      "Ground flaxseed",
      "Cardamom powder (if used)"
    ],
    keyBenefits: [
      "Rich spectrum of minerals including magnesium, zinc, and plant Omega-3s",
      "Purely whole nuts, seeds, and dates with zero refined sugar",
      "Prepared fresh daily for sustained energy and mindful satiety",
      "Crunchy, satisfying texture to replace processed snacks"
    ],
    targetAudience: ["women", "men", "young-adults", "older-adults", "all"],
    nutrition: {
      servingSize: "1 Laddu (25g)",
      caloriesApprox: 120,
      proteinG: 4.0,
      carbsG: 9.8,
      healthyFatsG: 7.6,
      dietaryFiberG: 3.1,
      sugarG: 5.8,
      sweetenerType: "Natural Dates (Zero Refined Sugar)"
    },
    price: 750,
    weight: "250 g (Fresh Daily Pack)",
    badges: ["Fresh Daily", "Seed & Nut Power", "Zero Refined Sugar"],
    inStock: true,
    featured: true,
    chakraTheme: {
      chakraName: "Throat Chakra (Vishuddha)",
      chakraMeaning: "Balance, Clarity & Daily Nourishment",
      accentColor: "#6B21A8"
    },
    storageInstructions: "Fresh daily batch. Store in an airtight container in a cool, dry place.",
    allergenWarning: "Contains: Almonds and walnuts (tree nuts), and sesame seeds."
  },
  {
    id: "kas-dark-chocolate-cocoa-ragi",
    image: "/products/kas-dark-chocolate-cocoa-ragi.jpg",
    name: "Dark Chocolate / Cocoa Ragi Laddu - Unique Recipe",
    hindiName: "डार्क चॉकलेट / कोको रागी लड्डू — विशेष रेसिपी",
    category: "millets",
    categoryLabel: "Unique Recipe Collection",
    tagline: "Fresh Daily • Finger Millet (Ragi), Cocoa & Dark Chocolate",
    description:
      "Dr. KAS's unique recipe prepared fresh daily with roasted finger millet flour (ragi), desi ghee, dates, dark chocolate chips, almonds, cashews, cocoa powder, a hint of sea salt, and coffee powder.",
    ingredients: [
      "Finger millet flour (ragi)",
      "Desi ghee",
      "Dates",
      "Dark chocolate chips",
      "Almonds and cashews",
      "Cocoa powder",
      "Peanut butter (if used)",
      "Sea salt",
      "Coffee powder"
    ],
    keyBenefits: [
      "Wholesome finger millet (ragi) paired with rich dark chocolate & cocoa",
      "Naturally sweetened with dates in a signature unique recipe",
      "Prepared fresh daily in small batches with pure desi ghee",
      "A guilt-free chocolatey treat for children and adults alike"
    ],
    targetAudience: ["children", "young-adults", "women", "men", "all"],
    nutrition: {
      servingSize: "1 Laddu (25g)",
      caloriesApprox: 116,
      proteinG: 3.1,
      carbsG: 13.5,
      healthyFatsG: 5.9,
      dietaryFiberG: 2.5,
      sugarG: 7.4,
      sweetenerType: "Dates & Dark Chocolate"
    },
    price: 750,
    weight: "250 g (Fresh Daily Pack)",
    badges: ["Fresh Daily", "Unique Recipe", "Ragi & Cocoa"],
    inStock: true,
    featured: true,
    chakraTheme: {
      chakraName: "Root Chakra (Muladhara)",
      chakraMeaning: "Grounded Strength & Wholesome Indulgence",
      accentColor: "#5C3A21"
    },
    storageInstructions: "Fresh daily batch. Store in a cool, dry airtight container away from heat.",
    allergenWarning: "Contains: Milk (ghee and potentially chocolate), almonds and cashews (tree nuts); peanuts if peanut butter is used."
  }
];

export const initialOrders: DatabaseSchema["orders"] = [
  {
    id: "KAS-7821",
    customerName: "Pooja Malhotra",
    phone: "+91 98112 34567",
    email: "pooja.malhotra@example.com",
    address: "B-402, Green Glen Layout, Bellandur",
    city: "Bengaluru",
    pincode: "560103",
    items: [
      {
        productId: "kas-royal-date-almond-pistachio",
        productName: "Royal Date, Almond & Pistachio Laddu",
        quantity: 2,
        price: 750
      },
      {
        productId: "kas-dark-chocolate-cocoa-ragi",
        productName: "Dark Chocolate / Cocoa Ragi Laddu - Unique Recipe",
        quantity: 1,
        price: 750
      }
    ],
    subtotal: 2250,
    shippingFee: 0,
    totalAmount: 2250,
    paymentMethod: "upi",
    orderNotes: "Please deliver before Friday afternoon.",
    status: "Dispatched",
    statusHistory: [
      {
        status: "Received",
        timestamp: "2026-10-18T10:30:00.000Z",
        note: "Order confirmed via UPI"
      },
      {
        status: "Preparing",
        timestamp: "2026-10-18T14:00:00.000Z",
        note: "Fresh daily batch hand-rolled with pure ghee"
      },
      {
        status: "Dispatched",
        timestamp: "2026-10-19T09:15:00.000Z",
        note: "Shipped via BlueDart Courier #BD889271"
      }
    ],
    createdAt: "2026-10-18T10:30:00.000Z"
  },
  {
    id: "KAS-8492",
    customerName: "Vikram Singhania",
    phone: "+91 98201 87654",
    email: "vikram.singhania@example.com",
    address: "Flat 12A, Sea View Towers, Worli",
    city: "Mumbai",
    pincode: "400018",
    items: [
      {
        productId: "kas-nut-seed-nourishment",
        productName: "Nut & Seed Nourishment Laddu",
        quantity: 2,
        price: 750
      }
    ],
    subtotal: 1500,
    shippingFee: 0,
    totalAmount: 1500,
    paymentMethod: "upi",
    orderNotes: "Fresh daily batch preferred.",
    status: "Preparing",
    statusHistory: [
      {
        status: "Received",
        timestamp: "2026-10-20T08:00:00.000Z",
        note: "Prepaid order confirmed"
      },
      {
        status: "Preparing",
        timestamp: "2026-10-20T11:30:00.000Z",
        note: "Fresh ingredients being ground and shaped"
      }
    ],
    createdAt: "2026-10-20T08:00:00.000Z"
  }
];

export const initialConsultations: DatabaseSchema["consultations"] = [
  {
    id: "CONS-101",
    clientName: "Sunita Deshmukh",
    phone: "+91 97654 32100",
    email: "sunita.d@example.com",
    topic: "Nutritional Psychology & Mindful Eating Habits",
    preferredDate: "2026-10-24",
    preferredTime: "11:00 AM IST",
    notes: "Seeking advice on emotional snacking during high stress and setting up sustainable family breakfast habits.",
    status: "Confirmed",
    createdAt: "2026-10-19T14:20:00.000Z"
  },
  {
    id: "CONS-102",
    clientName: "Rahul Vardhan",
    phone: "+91 99100 88223",
    email: "rahul.vardhan@example.com",
    topic: "Active Lifestyle & Metabolic Fueling for Men",
    preferredDate: "2026-10-26",
    preferredTime: "04:30 PM IST",
    notes: "Looking to replace processed protein bars with traditional dry-fruit/millet nutrition for endurance workouts.",
    status: "Pending Review",
    createdAt: "2026-10-20T10:15:00.000Z"
  }
];

export const defaultDatabase: DatabaseSchema = {
  products: initialProducts,
  orders: initialOrders,
  consultations: initialConsultations
};
