'use server';
/**
 * @fileOverview A Genkit flow for generating personalized eco-plan recommendations.
 *
 * - generateEcoPlan - A function that handles the eco-plan generation process.
 * - GenerateEcoPlanInput - The input type for the generateEcoPlan function.
 * - GenerateEcoPlanOutput - The return type for the generateEcoPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TransportationTypeSchema = z.enum(['Car', 'Bike', 'Bus', 'Train', 'Walking']);
const FoodPreferenceSchema = z.enum(['Vegetarian', 'Mixed', 'Non-Vegetarian']);
const WasteGenerationLevelSchema = z.enum(['Low', 'Medium', 'High']);

const GenerateEcoPlanInputSchema = z.object({
  dailyTravelDistanceKm: z.number().describe('Daily travel distance in kilometers.'),
  transportationType: TransportationTypeSchema.describe('Primary mode of transportation.'),
  monthlyElectricityUsageKwh: z.number().describe('Monthly electricity usage in kilowatt-hours.'),
  foodPreference: FoodPreferenceSchema.describe('User\'s food preference.'),
  wasteGenerationLevel: WasteGenerationLevelSchema.describe('Level of waste generation.'),
});
export type GenerateEcoPlanInput = z.infer<typeof GenerateEcoPlanInputSchema>;

const GenerateEcoPlanOutputSchema = z.object({
  recommendations: z.array(
    z.object({
      category: z.string().describe('The category of the recommendation (e.g., Transportation, Energy, Diet, Waste).'),
      tip: z.string().describe('An actionable tip to reduce environmental impact within the category.'),
    })
  ).describe('A list of personalized recommendations.'),
});
export type GenerateEcoPlanOutput = z.infer<typeof GenerateEcoPlanOutputSchema>;

export async function generateEcoPlan(input: GenerateEcoPlanInput): Promise<GenerateEcoPlanOutput> {
  return generateEcoPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateEcoPlanPrompt',
  input: {schema: GenerateEcoPlanInputSchema},
  output: {schema: GenerateEcoPlanOutputSchema},
  prompt: `You are an AI assistant specialized in providing personalized eco-friendly recommendations.

Based on the user's carbon footprint data, generate specific and actionable tips to help them reduce their environmental impact.
Categorize the recommendations into 'Transportation', 'Energy', 'Diet', and 'Waste'. Ensure each tip is practical and easy to implement.

User Carbon Footprint Data:
- Daily Travel Distance: {{{dailyTravelDistanceKm}}} km
- Transportation Type: {{{transportationType}}}
- Monthly Electricity Usage: {{{monthlyElectricityUsageKwh}}} kWh
- Food Preference: {{{foodPreference}}}
- Waste Generation Level: {{{wasteGenerationLevel}}}

Provide an array of recommendations, each with a 'category' and a 'tip'. Focus on actionable steps.`,
});

const generateEcoPlanFlow = ai.defineFlow(
  {
    name: 'generateEcoPlanFlow',
    inputSchema: GenerateEcoPlanInputSchema,
    outputSchema: GenerateEcoPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
