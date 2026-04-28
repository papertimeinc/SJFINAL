
export type GstType = 'Local' | 'Interstate' | 'Union';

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
 * Centralized jewelry calculation logic for Subhash Jewellers.
 * Follows the step-by-step audit trail: 
 * Rate * Qty -> Disc 1 -> Disc 2 -> VA -> Round Off -> GST (3%)
 */
export function calculateJewelryItem(params: {
  baseRate: number;
  quantity: number;
  discount1: number;
  discount2: number;
  valueAddition: number;
  roundOff: number;
  gstType: GstType;
}): CalculationResult {
  const baseValue = params.baseRate * params.quantity;
  
  const disc1Amount = baseValue * (params.discount1 / 100);
  const afterD1 = baseValue - disc1Amount;
  
  const disc2Amount = afterD1 * (params.discount2 / 100);
  const afterD2 = afterD1 - disc2Amount;
  
  const vaAmount = afterD2 * (params.valueAddition / 100);
  const subAfterVA = afterD2 + vaAmount;
  
  const netAfterRound = subAfterVA + params.roundOff;
  
  // Fixed 3% GST logic
  const gstAmount = netAfterRound * 0.03;
  
  let cgst = 0, sgst = 0, igst = 0, utgst = 0;
  
  if (params.gstType === 'Local') {
    cgst = gstAmount / 2;
    sgst = gstAmount / 2;
  } else if (params.gstType === 'Interstate') {
    igst = gstAmount;
  } else {
    cgst = gstAmount / 2;
    utgst = gstAmount / 2;
  }
  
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
    finalTotal: netAfterRound + gstAmount
  };
}
