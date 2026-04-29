
import { GstType } from "./store/app-context";

export type CalculationParams = {
  baseRate: number;
  quantity: number;
  discount1: number;
  discount1Type: 'flat' | 'percent';
  discount2: number;
  discount2Type: 'flat' | 'percent';
  valueAddition: number;
  valueAdditionType: 'flat' | 'percent';
  roundOff: number;
  gstType: GstType;
};

export type CalculationResult = {
  baseValue: number;
  disc1Amount: number;
  afterD1: number;
  disc2Amount: number;
  afterD2: number;
  vaAmount: number;
  subAfterVA: number;
  netAfterRound: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  utgst: number;
  finalTotal: number;
};

/**
 * Advanced Jewellery Sequential Pricing Logic
 */
export function calculateJewelryItem(params: CalculationParams): CalculationResult {
  const { 
    baseRate, 
    quantity, 
    discount1, 
    discount1Type, 
    discount2, 
    discount2Type, 
    valueAddition, 
    valueAdditionType,
    roundOff,
    gstType
  } = params;

  // Step 1: Base Value
  const baseValue = baseRate * quantity;

  // Step 2: Discount 1
  const disc1Amount = discount1Type === 'percent' 
    ? baseValue * (discount1 / 100) 
    : discount1 * quantity;
  
  const afterD1 = Math.max(0, baseValue - disc1Amount);

  // Step 3: Discount 2 (Sequential)
  const disc2Amount = discount2Type === 'percent'
    ? afterD1 * (discount2 / 100)
    : discount2 * quantity;

  const afterD2 = Math.max(0, afterD1 - disc2Amount);

  // Step 4: Value Addition (Applied after discounts)
  const vaAmount = valueAdditionType === 'percent'
    ? afterD2 * (valueAddition / 100)
    : valueAddition * quantity;

  const subAfterVA = afterD2 + vaAmount;

  // Step 5: Round Off
  const netAfterRound = subAfterVA + roundOff;

  // Step 6: GST (ALWAYS calculated on subAfterVA, NOT on netAfterRound)
  // GST Split fixed at 3% for Subhash Jewellers
  const gstAmount = subAfterVA * 0.03;
  
  let cgst = 0, sgst = 0, igst = 0, utgst = 0;
  
  if (gstType === 'Local') {
    cgst = gstAmount / 2;
    sgst = gstAmount / 2;
  } else if (gstType === 'Interstate') {
    igst = gstAmount;
  } else {
    cgst = gstAmount / 2;
    utgst = gstAmount / 2;
  }

  // Final Total
  const finalTotal = netAfterRound + gstAmount;

  return {
    baseValue,
    disc1Amount,
    afterD1,
    disc2Amount,
    afterD2,
    vaAmount,
    subAfterVA,
    netAfterRound,
    gstAmount,
    cgst,
    sgst,
    igst,
    utgst,
    finalTotal
  };
}
