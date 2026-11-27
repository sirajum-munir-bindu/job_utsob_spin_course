/**
 * Discount segments configuration for Course Discount Spin Wheel.
 * 
 * Total probability sums strictly to 100%.
 * Segments are ordered in clockwise sequence around the 360-degree wheel.
 */

export interface DiscountSegment {
  id: number;
  discountPercentage: number;
  label: string;
  probability: number; // in percentage e.g. 25 = 25%
  color: string;
  textColor: string;
  accentColor: string;
}

export const DISCOUNT_SEGMENTS: DiscountSegment[] = [
  {
    id: 1,
    discountPercentage: 5,
    label: "5% OFF",
    probability: 25,
    color: "#2563eb", // Royal Blue
    textColor: "#ffffff",
    accentColor: "#93c5fd",
  },
  {
    id: 2,
    discountPercentage: 10,
    label: "10% OFF",
    probability: 20,
    color: "#7c3aed", // Rich Violet
    textColor: "#ffffff",
    accentColor: "#c4b5fd",
  },
  {
    id: 3,
    discountPercentage: 15,
    label: "15% OFF",
    probability: 15,
    color: "#059669", // Emerald Green
    textColor: "#ffffff",
    accentColor: "#6ee7b7",
  },
  {
    id: 4,
    discountPercentage: 20,
    label: "20% OFF",
    probability: 12,
    color: "#d97706", // Amber
    textColor: "#ffffff",
    accentColor: "#fde68a",
  },
  {
    id: 5,
    discountPercentage: 25,
    label: "25% OFF",
    probability: 10,
    color: "#dc2626", // Crimson Red
    textColor: "#ffffff",
    accentColor: "#fca5a5",
  },
  {
    id: 6,
    discountPercentage: 30,
    label: "30% OFF",
    probability: 7,
    color: "#0891b2", // Cyan
    textColor: "#ffffff",
    accentColor: "#67e8f9",
  },
  {
    id: 7,
    discountPercentage: 50,
    label: "50% OFF",
    probability: 5,
    color: "#9333ea", // Purple
    textColor: "#ffffff",
    accentColor: "#e9d5ff",
  },
  {
    id: 8,
    discountPercentage: 65,
    label: "65% OFF",
    probability: 3,
    color: "#ea580c", // Deep Orange
    textColor: "#ffffff",
    accentColor: "#fdba74",
  },
  {
    id: 9,
    discountPercentage: 70,
    label: "70% OFF",
    probability: 2,
    color: "#4f46e5", // Indigo
    textColor: "#ffffff",
    accentColor: "#a5b4fc",
  },
  {
    id: 10,
    discountPercentage: 80,
    label: "80% OFF",
    probability: 1,
    color: "#e11d48", // Rose Red (Jackpot!)
    textColor: "#ffffff",
    accentColor: "#fecdd3",
  },
];

/**
 * Weighted random discount selection algorithm.
 * Selects a winning discount strictly on the backend based on defined probabilities.
 */
export function selectWinningDiscount(): DiscountSegment {
  const totalWeight = DISCOUNT_SEGMENTS.reduce((sum, item) => sum + item.probability, 0);
  const randomValue = Math.random() * totalWeight;

  let cumulative = 0;
  for (const segment of DISCOUNT_SEGMENTS) {
    cumulative += segment.probability;
    if (randomValue <= cumulative) {
      return segment;
    }
  }

  // Fallback to highest probability segment if rounding edge cases occur
  return DISCOUNT_SEGMENTS[0];
}

/**
 * Calculates the exact stop rotation angle in degrees for the wheel pointer at the top (270° or 0° depending on frame).
 * When pointer is at TOP (12 o'clock, 0 degrees / 90 degrees):
 * Total segments = 10 -> each segment is 36 degrees (360 / 10).
 * Index i segment center = (i * 36) + 18 degrees clockwise from 0.
 * To bring segment i to the TOP pointer (270 deg or 0 deg), we rotate counter-clockwise or compute target angle.
 */
export function calculateSegmentAngles() {
  const segmentCount = DISCOUNT_SEGMENTS.length;
  const degreesPerSegment = 360 / segmentCount;

  return DISCOUNT_SEGMENTS.map((segment, index) => {
    const startAngle = index * degreesPerSegment;
    const endAngle = (index + 1) * degreesPerSegment;
    const centerAngle = startAngle + degreesPerSegment / 2;

    return {
      ...segment,
      index,
      startAngle,
      endAngle,
      centerAngle,
      degreesPerSegment,
    };
  });
}
