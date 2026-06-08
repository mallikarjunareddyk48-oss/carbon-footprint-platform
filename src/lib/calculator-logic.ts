export type TransportationType = 'Car' | 'Bike' | 'Bus' | 'Train' | 'Walking';
export type FoodPreference = 'Vegetarian' | 'Mixed' | 'Non-Vegetarian';
export type WasteLevel = 'Low' | 'Medium' | 'High';

export interface EcoData {
  dailyTravelDistanceKm: number;
  transportationType: TransportationType;
  monthlyElectricityUsageKwh: number;
  foodPreference: FoodPreference;
  wasteGenerationLevel: WasteLevel;
  date: string;
}

export interface CalculationResult {
  totalMonthlyCo2: number;
  category: 'Low' | 'Medium' | 'High';
  breakdown: {
    transportation: number;
    energy: number;
    diet: number;
    waste: number;
  };
}

const TRANSPORT_FACTORS: Record<TransportationType, number> = {
  Car: 0.18,
  Bus: 0.08,
  Train: 0.04,
  Bike: 0,
  Walking: 0,
};

const DIET_FACTORS: Record<FoodPreference, number> = {
  Vegetarian: 1500 / 12, // ~1.5 tons annually per month
  Mixed: 2500 / 12,
  'Non-Vegetarian': 3300 / 12,
};

const WASTE_FACTORS: Record<WasteLevel, number> = {
  Low: 50,
  Medium: 100,
  High: 200,
};

const ELECTRICITY_FACTOR = 0.4; // 0.4 kg CO2 per kWh

export function calculateFootprint(data: EcoData): CalculationResult {
  const transportation = data.dailyTravelDistanceKm * 30 * TRANSPORT_FACTORS[data.transportationType];
  const energy = data.monthlyElectricityUsageKwh * ELECTRICITY_FACTOR;
  const diet = DIET_FACTORS[data.foodPreference];
  const waste = WASTE_FACTORS[data.wasteGenerationLevel];

  const total = transportation + energy + diet + waste;

  let category: 'Low' | 'Medium' | 'High' = 'Low';
  if (total > 600) category = 'High';
  else if (total > 300) category = 'Medium';

  return {
    totalMonthlyCo2: Math.round(total),
    category,
    breakdown: {
      transportation: Math.round(transportation),
      energy: Math.round(energy),
      diet: Math.round(diet),
      waste: Math.round(waste),
    },
  };
}
