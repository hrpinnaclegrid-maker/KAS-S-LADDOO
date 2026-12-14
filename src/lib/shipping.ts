/**
 * Destination-based delivery charge calculator for KAS Nourish & Nurture Foods.
 * Kitchen origin: Dwarka, New Delhi (110077).
 */

export const FREE_SHIPPING_THRESHOLD = 2500;

export type ShippingZoneId =
  | "delhi-ncr"
  | "north-india"
  | "metro"
  | "rest-of-india"
  | "special-zones";

export interface ShippingZoneInfo {
  id: ShippingZoneId;
  label: string;
  baseRate: number;
  estimatedDays: string;
}

export interface ShippingCalculationResult {
  fee: number;
  baseRate: number;
  zoneId: ShippingZoneId | null;
  zoneLabel: string;
  estimatedDays: string | null;
  isFreeShipping: boolean;
  isDestinationResolved: boolean;
}

const SHIPPING_ZONES: Record<ShippingZoneId, ShippingZoneInfo> = {
  "delhi-ncr": {
    id: "delhi-ncr",
    label: "Delhi & NCR",
    baseRate: 50,
    estimatedDays: "1–2 days",
  },
  "north-india": {
    id: "north-india",
    label: "North India",
    baseRate: 80,
    estimatedDays: "2–3 days",
  },
  metro: {
    id: "metro",
    label: "Metro Cities",
    baseRate: 100,
    estimatedDays: "3–4 days",
  },
  "rest-of-india": {
    id: "rest-of-india",
    label: "Rest of India",
    baseRate: 120,
    estimatedDays: "4–5 days",
  },
  "special-zones": {
    id: "special-zones",
    label: "J&K, North-East & Islands",
    baseRate: 150,
    estimatedDays: "5–7 days",
  },
};

const DELHI_NCR_CITIES = [
  "delhi",
  "new delhi",
  "dwarka",
  "noida",
  "greater noida",
  "gurgaon",
  "gurugram",
  "faridabad",
  "ghaziabad",
  "bahadurgarh",
  "sonipat",
];

const SPECIAL_ZONE_CITIES = [
  "srinagar",
  "jammu",
  "leh",
  "ladakh",
  "guwahati",
  "shillong",
  "imphal",
  "aizawl",
  "agartala",
  "kohima",
  "itanagar",
  "gangtok",
  "port blair",
  "dimapur",
  "silchar",
];

const METRO_CITIES = [
  "mumbai",
  "navi mumbai",
  "thane",
  "pune",
  "bengaluru",
  "bangalore",
  "hyderabad",
  "chennai",
  "kolkata",
  "ahmedabad",
  "surat",
];

const NORTH_INDIA_CITIES = [
  "jaipur",
  "chandigarh",
  "lucknow",
  "kanpur",
  "dehradun",
  "amritsar",
  "ludhiana",
  "jalandhar",
  "agra",
  "varanasi",
  "prayagraj",
  "allahabad",
  "udaipur",
  "jodhpur",
  "kota",
  "shimla",
  "haridwar",
  "rishikesh",
  "panipat",
  "karnal",
  "ambala",
  "rohtak",
  "patiala",
  "mohali",
  "panchkula",
];

const METRO_PINCODE_PREFIXES = ["400", "411", "560", "500", "600", "700", "380", "395"];

export function isValidIndianPincode(pincode: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pincode.trim());
}

function resolveZoneFromPincode(cleanPin: string): ShippingZoneId {
  // Delhi & NCR pincodes
  if (
    cleanPin.startsWith("110") ||
    cleanPin.startsWith("121") ||
    cleanPin.startsWith("122") ||
    cleanPin.startsWith("201") ||
    cleanPin.startsWith("1245") ||
    cleanPin.startsWith("131")
  ) {
    return "delhi-ncr";
  }

  // J&K, Ladakh, North-East & Islands
  if (
    cleanPin.startsWith("18") ||
    cleanPin.startsWith("19") ||
    cleanPin.startsWith("79") ||
    cleanPin.startsWith("744") ||
    cleanPin.startsWith("68255")
  ) {
    return "special-zones";
  }

  // Metro cities
  if (METRO_PINCODE_PREFIXES.some((prefix) => cleanPin.startsWith(prefix))) {
    return "metro";
  }

  // North India: HR, PB, CH, HP (12-17), UP, UK (20-28), Rajasthan (30-34)
  const prefix2 = Number(cleanPin.slice(0, 2));
  if (
    (prefix2 >= 12 && prefix2 <= 17) ||
    (prefix2 >= 20 && prefix2 <= 28) ||
    (prefix2 >= 30 && prefix2 <= 34)
  ) {
    return "north-india";
  }

  return "rest-of-india";
}

function resolveZoneFromCity(cleanCity: string): ShippingZoneId | null {
  if (!cleanCity) return null;

  if (DELHI_NCR_CITIES.some((c) => cleanCity.includes(c))) {
    return "delhi-ncr";
  }
  if (SPECIAL_ZONE_CITIES.some((c) => cleanCity.includes(c))) {
    return "special-zones";
  }
  if (METRO_CITIES.some((c) => cleanCity.includes(c))) {
    return "metro";
  }
  if (NORTH_INDIA_CITIES.some((c) => cleanCity.includes(c))) {
    return "north-india";
  }

  return null;
}

/**
 * Calculates delivery charges based on destination (pincode / city) and order subtotal.
 * Orders >= FREE_SHIPPING_THRESHOLD (₹2,500) qualify for free delivery across all zones.
 */
export function calculateShipping(params: {
  pincode?: string;
  city?: string;
  subtotal: number;
}): ShippingCalculationResult {
  const cleanPin = (params.pincode || "").replace(/\D/g, "");
  const cleanCity = (params.city || "").trim().toLowerCase();
  const subtotal = Math.max(0, Number(params.subtotal) || 0);
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;

  let zoneId: ShippingZoneId | null = null;

  if (isValidIndianPincode(cleanPin)) {
    zoneId = resolveZoneFromPincode(cleanPin);
  } else if (cleanCity) {
    zoneId = resolveZoneFromCity(cleanCity);
  }

  if (!zoneId) {
    return {
      fee: 0,
      baseRate: 0,
      zoneId: null,
      zoneLabel: "Enter destination pincode",
      estimatedDays: null,
      isFreeShipping,
      isDestinationResolved: false,
    };
  }

  const zone = SHIPPING_ZONES[zoneId];
  return {
    fee: subtotal === 0 || isFreeShipping ? 0 : zone.baseRate,
    baseRate: zone.baseRate,
    zoneId: zone.id,
    zoneLabel: zone.label,
    estimatedDays: zone.estimatedDays,
    isFreeShipping,
    isDestinationResolved: true,
  };
}
