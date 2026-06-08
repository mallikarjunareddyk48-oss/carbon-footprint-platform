"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useEcoData } from '@/hooks/use-eco-data';
import { 
  TransportationType, 
  FoodPreference, 
  WasteLevel,
  calculateFootprint 
} from '@/lib/calculator-logic';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Car, Bike, Bus, Train, Footprints, Zap, Utensils, Trash2, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function CalculatorPage() {
  const router = useRouter();
  const { saveEntry } = useEcoData();
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [formData, setFormData] = useState({
    dailyTravelDistanceKm: 0,
    transportationType: 'Car' as TransportationType,
    monthlyElectricityUsageKwh: 0,
    foodPreference: 'Mixed' as FoodPreference,
    wasteGenerationLevel: 'Medium' as WasteLevel,
  });

  const handleNext = () => setStep(s => Math.min(s + 1, totalSteps));
  const handleBack = () => setStep(s => Math.max(s - 1, 1));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveEntry(formData);
    router.push('/dashboard');
  };

  const progressValue = (step / totalSteps) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-8">
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-bold">Footprint Calculator</h1>
        <p className="text-muted-foreground">Enter your daily habits to see your impact on the planet.</p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center text-sm font-medium px-1">
          <span>Progress</span>
          <span className="text-primary">Step {step} of {totalSteps}</span>
        </div>
        <Progress value={progressValue} className="h-2" />
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="border-none shadow-xl overflow-hidden transition-all duration-300">
          <CardHeader className="bg-primary/5 pb-8">
            <div className="flex items-center gap-3 mb-2">
               {step === 1 && <div className="p-2 bg-primary rounded-lg text-white"><Car className="h-5 w-5" /></div>}
               {step === 2 && <div className="p-2 bg-primary rounded-lg text-white"><Zap className="h-5 w-5" /></div>}
               {step === 3 && <div className="p-2 bg-primary rounded-lg text-white"><Utensils className="h-5 w-5" /></div>}
               {step === 4 && <div className="p-2 bg-primary rounded-lg text-white"><Trash2 className="h-5 w-5" /></div>}
               <CardTitle>
                 {step === 1 && "Transportation Habits"}
                 {step === 2 && "Home Energy Usage"}
                 {step === 3 && "Dietary Choices"}
                 {step === 4 && "Waste Generation"}
               </CardTitle>
            </div>
            <CardDescription>
              {step === 1 && "How do you usually get around every day?"}
              {step === 2 && "Help us estimate your electricity emissions."}
              {step === 3 && "Your food choices have a significant CO2 impact."}
              {step === 4 && "Consider how much garbage your household produces."}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-8">
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              {step === 1 && (
                <>
                  <div className="space-y-3">
                    <Label htmlFor="dist">Daily Travel Distance (km)</Label>
                    <Input 
                      id="dist" 
                      type="number" 
                      min="0"
                      placeholder="e.g. 15" 
                      value={formData.dailyTravelDistanceKm || ''}
                      onChange={(e) => setFormData({ ...formData, dailyTravelDistanceKm: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="type">Primary Transportation Mode</Label>
                    <Select 
                      value={formData.transportationType} 
                      onValueChange={(val: TransportationType) => setFormData({ ...formData, transportationType: val })}
                    >
                      <SelectTrigger id="type">
                        <SelectValue placeholder="Select mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Car">🚗 Car</SelectItem>
                        <SelectItem value="Bus">🚌 Bus</SelectItem>
                        <SelectItem value="Train">🚄 Train</SelectItem>
                        <SelectItem value="Bike">🚲 Bike</SelectItem>
                        <SelectItem value="Walking">🚶 Walking</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <Label htmlFor="elec">Monthly Electricity Usage (kWh)</Label>
                  <CardDescription className="mb-2 italic">Check your utility bill for accurate data.</CardDescription>
                  <Input 
                    id="elec" 
                    type="number" 
                    min="0"
                    placeholder="e.g. 250" 
                    value={formData.monthlyElectricityUsageKwh || ''}
                    onChange={(e) => setFormData({ ...formData, monthlyElectricityUsageKwh: Number(e.target.value) })}
                  />
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <Label htmlFor="food">Primary Diet Preference</Label>
                  <Select 
                    value={formData.foodPreference} 
                    onValueChange={(val: FoodPreference) => setFormData({ ...formData, foodPreference: val })}
                  >
                    <SelectTrigger id="food">
                      <SelectValue placeholder="Select diet" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Vegetarian">🥗 Vegetarian</SelectItem>
                      <SelectItem value="Mixed">🥪 Mixed (Meat & Veg)</SelectItem>
                      <SelectItem value="Non-Vegetarian">🥩 Non-Vegetarian (Frequent Meat)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  <Label htmlFor="waste">Waste Generation Level</Label>
                  <Select 
                    value={formData.wasteGenerationLevel} 
                    onValueChange={(val: WasteLevel) => setFormData({ ...formData, wasteGenerationLevel: val })}
                  >
                    <SelectTrigger id="waste">
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">♻️ Low (Active Recycler)</SelectItem>
                      <SelectItem value="Medium">🗑️ Medium (Standard Household)</SelectItem>
                      <SelectItem value="High">🏭 High (Large amount of waste)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter className="bg-primary/5 p-8 flex justify-between gap-4">
            <Button 
              type="button"
              variant="outline" 
              onClick={handleBack} 
              disabled={step === 1}
              className="rounded-full px-6"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            
            {step < totalSteps ? (
              <Button 
                type="button"
                onClick={handleNext} 
                className="rounded-full px-6 bg-primary"
              >
                Next <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button 
                type="submit" 
                className="rounded-full px-8 bg-accent hover:bg-accent/90"
              >
                Complete Calculation <CheckCircle2 className="ml-2 h-4 w-4" />
              </Button>
            )}
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
