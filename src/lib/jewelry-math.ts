
import { PURITY_MAP } from "./store/app-context";

export type CalculationResult = {
  baseValue: number;
  discountAmount: number;
  afterDiscount: number;
  gstAmount: number;
  finalTotal: number;
};

/**
 * Rebuilt Jewelry Calculation Logic
 */
export function calculateJewelryPrice(params: {
  variantType: 'weight' | 'piece';
  baseRate?: number;
  weight?: number;
  price?: number;
  purity?: string;
  discount: { type: 'flat' | 'percent'; value: number };
  gst: number;
}): CalculationResult {
  let baseValue = 0;

  if (params.variantType === 'weight') {
    const purityFactor = params.purity ? (PURITY_MAP[params.purity] || 1.0) : 1.0;
    baseValue = (params.weight || 0) * (params.baseRate || 0) * purityFactor;
  } else {
    baseValue = params.price || 0;
  }

  const discountAmount = params.discount.type === 'percent' 
    ? baseValue * (params.discount.value / 100) 
    : params.discount.value;
  
  const afterDiscount = Math.max(0, baseValue - discountAmount);
  const gstAmount = afterDiscount * (params.gst / 100);
  const finalTotal = afterDiscount + gstAmount;

  return {
    baseValue,
    discountAmount,
    afterDiscount,
    gstAmount,
    finalTotal
  };
}
