import type {
  Condition,
  ShaftLength,
  StartType,
  Steering,
  StockStatus,
  Stroke,
  Trim,
  Rotation,
  EnquiryStatus,
} from "@prisma/client";

export const STROKE_LABELS: Record<Stroke, string> = {
  TWO_STROKE: "2-stroke",
  FOUR_STROKE: "4-stroke",
  ELECTRIC: "Electric",
};

export const SHAFT_LABELS: Record<ShaftLength, string> = {
  S15: '15" short',
  L20: '20" long',
  XL25: '25" X-long',
  XXL30: '30" XX-long',
  XXXL35: '35"',
};

export const SHAFT_INCHES: Record<ShaftLength, number> = {
  S15: 15,
  L20: 20,
  XL25: 25,
  XXL30: 30,
  XXXL35: 35,
};

export const START_LABELS: Record<StartType, string> = {
  MANUAL: "Manual (pull) start",
  ELECTRIC: "Electric start",
};

export const STEERING_LABELS: Record<Steering, string> = {
  TILLER: "Tiller",
  REMOTE: "Remote",
};

export const TRIM_LABELS: Record<Trim, string> = {
  MANUAL: "Manual tilt",
  POWER_TRIM_TILT: "Power trim & tilt",
};

export const ROTATION_LABELS: Record<Rotation, string> = {
  STANDARD: "Standard",
  COUNTER: "Counter",
};

export const CONDITION_LABELS: Record<Condition, string> = {
  NEW: "New",
  USED: "Used",
  RECONDITIONED: "Reconditioned",
  CLASSIC_VINTAGE: "Classic / vintage",
};

export const STOCK_LABELS: Record<StockStatus, string> = {
  IN_STOCK: "In stock",
  LOW_STOCK: "Low stock",
  OUT_OF_STOCK: "Out of stock",
  AVAILABLE_TO_ORDER: "Available to order",
};

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  NEW: "New",
  REPLIED: "Replied",
  QUOTED: "Quoted",
  WON: "Won",
  LOST: "Lost",
  SPAM: "Spam",
};

/** schema.org availability mapping for Product JSON-LD */
export const STOCK_SCHEMA: Record<StockStatus, string> = {
  IN_STOCK: "https://schema.org/InStock",
  LOW_STOCK: "https://schema.org/LimitedAvailability",
  OUT_OF_STOCK: "https://schema.org/OutOfStock",
  AVAILABLE_TO_ORDER: "https://schema.org/BackOrder",
};

export const CONDITION_SCHEMA: Record<Condition, string> = {
  NEW: "https://schema.org/NewCondition",
  USED: "https://schema.org/UsedCondition",
  RECONDITIONED: "https://schema.org/RefurbishedCondition",
  CLASSIC_VINTAGE: "https://schema.org/UsedCondition",
};

export const STROKE_VALUES = Object.keys(STROKE_LABELS) as Stroke[];
export const SHAFT_VALUES = Object.keys(SHAFT_LABELS) as ShaftLength[];
export const START_VALUES = Object.keys(START_LABELS) as StartType[];
export const STEERING_VALUES = Object.keys(STEERING_LABELS) as Steering[];
export const TRIM_VALUES = Object.keys(TRIM_LABELS) as Trim[];
export const ROTATION_VALUES = Object.keys(ROTATION_LABELS) as Rotation[];
export const CONDITION_VALUES = Object.keys(CONDITION_LABELS) as Condition[];
export const STOCK_VALUES = Object.keys(STOCK_LABELS) as StockStatus[];
export const ENQUIRY_STATUS_VALUES = Object.keys(ENQUIRY_STATUS_LABELS) as EnquiryStatus[];
