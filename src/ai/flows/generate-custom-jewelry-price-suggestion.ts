'use server';
/**
 * @fileOverview An AI-powered pricing assistant for custom or unique jewelry pieces.
 *
 * - generateCustomJewelryPriceSuggestion - A function that generates a suggested fair market price and detailed cost breakdown.
 * - GenerateCustomJewelryPriceSuggestionInput - The input type for the generateCustomJewelryPriceSuggestion function.
 * - GenerateCustomJewelryPriceSuggestionOutput - The return type for the generateCustomJewelryPriceSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCustomJewelryPriceSuggestionInputSchema = z.object({
  material: z
    .string()
    .describe('The primary material of the jewelry piece (e.g., Gold, Silver, Platinum, Diamond).'),
  weight: z
    .number()
    .describe('The weight of the primary material. Use grams for metals, carats for gemstones.'),
  unit: z.string().describe('The unit for the weight (e.g., "grams", "carats", "pieces").'),
  craftsmanshipComplexity: z
    .enum(['simple', 'moderate', 'complex', 'intricate'])
    .describe('The complexity level of the craftsmanship.'),
  designDescription: z
    .string()
    .describe('A detailed description of the custom jewelry design.'),
  currentGoldRatePerGram: z.number().describe('The current market rate for gold per gram in USD.'),
  currentSilverRatePerGram: z.number().describe('The current market rate for silver per gram in USD.'),
  marketTrendFactor: z
    .number()
    .min(0.5)
    .max(1.5)
    .describe(
      'A factor representing current market demand/supply impact (e.g., 0.9 for low demand, 1.1 for high demand).' + 
      'The LLM should use this as a multiplier for the total cost before GST.'
    ),
});
export type GenerateCustomJewelryPriceSuggestionInput = z.infer<
  typeof GenerateCustomJewelryPriceSuggestionInputSchema
>;

const GenerateCustomJewelryPriceSuggestionOutputSchema = z.object({
  suggestedPrice: z.number().describe('The overall suggested fair market price for the jewelry piece.'),
  detailedBreakdown: z.object({
    baseMaterialCost: z.number().describe('The cost of the raw material based on weight and current rates.'),
    craftsmanshipCharge: z.number().describe('The cost associated with the craftsmanship complexity.'),
    designPremium: z.number().describe('An additional premium for the unique custom design.'),
    subtotalBeforeMarketAdjustment: z
      .number()
      .describe('The sum of material cost, craftsmanship charge, and design premium.'),
    marketAdjustmentAmount: z
      .number()
      .describe('The adjustment amount based on the market trend factor.'),
    totalBeforeGST: z
      .number()
      .describe('The total cost before applying Goods and Services Tax (GST).'),
    gstPercentage: z.literal(0.03).describe('The GST rate applied (fixed at 3%).'),
    gstAmount: z.number().describe('The calculated GST amount.'),
    finalQuotedPrice: z.number().describe('The final price including all costs and GST.'),
  }),
  justification: z
    .string()
    .describe('A detailed explanation and rationale for the suggested pricing breakdown.'),
});
export type GenerateCustomJewelryPriceSuggestionOutput = z.infer<
  typeof GenerateCustomJewelryPriceSuggestionOutputSchema
>;

export async function generateCustomJewelryPriceSuggestion(
  input: GenerateCustomJewelryPriceSuggestionInput
): Promise<GenerateCustomJewelryPriceSuggestionOutput> {
  return generateCustomJewelryPriceSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'customJewelryPricingPrompt',
  input: {schema: GenerateCustomJewelryPriceSuggestionInputSchema},
  output: {schema: GenerateCustomJewelryPriceSuggestionOutputSchema},
  prompt: `You are an expert jewelry appraiser and pricing strategist for a high-end jewelry shop. Your task is to calculate a fair market price and provide a detailed cost breakdown for a custom or unique jewelry piece.

Here are the details for the custom jewelry piece:
- Primary Material: {{{material}}}
- Weight: {{{weight}}} {{{unit}}}
- Craftsmanship Complexity: {{{craftsmanshipComplexity}}}
- Design Description: "{{{designDescription}}}"
- Current Gold Rate per Gram (USD): {{{currentGoldRatePerGram}}}
- Current Silver Rate per Gram (USD): {{{currentSilverRatePerGram}}}
- Market Trend Factor: {{{marketTrendFactor}}} (This factor should be applied as a multiplier to the total cost before GST to reflect current market conditions.)

Follow these steps to calculate the detailed breakdown and final price:

1.  **Calculate Base Material Cost:**
    *   If the material is 'Gold' and unit is 'grams', use currentGoldRatePerGram * weight.
    *   If the material is 'Silver' and unit is 'grams', use currentSilverRatePerGram * weight.
    *   For other materials like 'Platinum' or 'Diamond' (or other units), estimate a fair base material cost considering its value per unit or typical market price. Make an informed assumption if specific rates aren't provided for these.

2.  **Determine Craftsmanship Charge:**
    *   Based on 'craftsmanshipComplexity':
        *   'simple': Low charge (e.g., 50-100 USD)
        *   'moderate': Medium charge (e.g., 100-250 USD)
        *   'complex': High charge (e.g., 250-500 USD)
        *   'intricate': Very high charge (e.g., 500-1000 USD or more)
    *   Adjust this based on the designDescription if it implies higher effort.

3.  **Estimate Design Premium:**
    *   Assign a premium for the uniqueness and artistic value of the custom design. This can be a percentage of the material + craftsmanship, or a fixed amount (e.g., 50-300 USD) based on complexity.

4.  **Calculate Subtotal Before Market Adjustment:** Sum of Base Material Cost, Craftsmanship Charge, and Design Premium.

5.  **Apply Market Trend Factor:** Multiply the 'Subtotal Before Market Adjustment' by the 'marketTrendFactor' to get 'totalBeforeGST'. The market adjustment amount is the difference between these two.

6.  **Calculate GST:** GST is fixed at 3% (0.03) of 'totalBeforeGST'.

7.  **Calculate Final Quoted Price:** Sum of 'totalBeforeGST' and 'gstAmount'.

Ensure all calculated prices are reasonable and reflect current market standards for jewelry. Provide a comprehensive justification for your pricing decisions in the 'justification' field, explaining how each component contributes to the final price.

Strictly output the response in the specified JSON format.`,
});

const generateCustomJewelryPriceSuggestionFlow = ai.defineFlow(
  {
    name: 'generateCustomJewelryPriceSuggestionFlow',
    inputSchema: GenerateCustomJewelryPriceSuggestionInputSchema,
    outputSchema: GenerateCustomJewelryPriceSuggestionOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
