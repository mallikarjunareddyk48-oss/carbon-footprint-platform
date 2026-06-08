"use client"

import { useEffect, useState } from 'react';
import { useEcoData } from '@/hooks/use-eco-data';
import { generateEcoPlan, GenerateEcoPlanOutput } from '@/ai/flows/generate-eco-plan';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Car, Zap, Utensils, Trash2, Loader2, CheckCircle2, ChevronRight, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function RecommendationsPage() {
  const { history, isLoaded } = useEcoData();
  const [recommendations, setRecommendations] = useState<GenerateEcoPlanOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const fetchRecommendations = async () => {
    if (history.length === 0) return;
    
    setLoading(true);
    setError(false);
    try {
      const latest = history[0];
      const result = await generateEcoPlan({
        dailyTravelDistanceKm: latest.dailyTravelDistanceKm,
        transportationType: latest.transportationType,
        monthlyElectricityUsageKwh: latest.monthlyElectricityUsageKwh,
        foodPreference: latest.foodPreference,
        wasteGenerationLevel: latest.wasteGenerationLevel,
      });
      setRecommendations(result);
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoaded && history.length > 0 && !recommendations) {
      fetchRecommendations();
    }
  }, [isLoaded, history]);

  if (!isLoaded) return <div className="py-20 text-center">Loading...</div>;

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 py-20 text-center">
        <div className="bg-primary/10 p-6 rounded-full">
          <Sparkles className="h-12 w-12 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">No Personalization Available</h2>
          <p className="text-muted-foreground max-w-md">
            Complete a carbon calculation first so our AI can curate a specific eco-plan just for you.
          </p>
        </div>
        <Button asChild size="lg" className="rounded-full px-8">
          <Link href="/calculator">Go to Calculator</Link>
        </Button>
      </div>
    );
  }

  const getIconForCategory = (cat: string) => {
    const c = cat.toLowerCase();
    if (c.includes('transport')) return <Car className="h-5 w-5" />;
    if (c.includes('energy')) return <Zap className="h-5 w-5" />;
    if (c.includes('diet')) return <Utensils className="h-5 w-5" />;
    if (c.includes('waste')) return <Trash2 className="h-5 w-5" />;
    return <Sparkles className="h-5 w-5" />;
  };

  return (
    <div className="space-y-12 pb-16">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-primary font-bold mb-2">
            <Sparkles className="h-5 w-5" />
            AI-Tailored Eco-Plan
          </div>
          <h1 className="text-4xl font-bold">Your Personalized Plan</h1>
          <p className="text-muted-foreground">Actionable steps generated based on your footprint data.</p>
        </div>
        <Button 
          variant="outline" 
          onClick={fetchRecommendations} 
          disabled={loading}
          className="rounded-full flex items-center gap-2"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Regenerate Plan
        </Button>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <Loader2 className="h-12 w-12 text-primary animate-spin" />
          <p className="text-muted-foreground animate-pulse">Our AI is analyzing your habits...</p>
        </div>
      ) : error ? (
        <Card className="bg-destructive/10 border-destructive">
          <CardContent className="p-8 text-center space-y-4">
            <p className="text-destructive font-medium">Failed to generate recommendations. Please try again.</p>
            <Button onClick={fetchRecommendations}>Retry</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-8">
          {recommendations?.recommendations.map((rec, i) => (
            <Card key={i} className="group shadow-md hover:shadow-xl transition-all duration-300 border-none bg-white dark:bg-card staggered-entry" style={{ animationDelay: `${i * 0.1}s` }}>
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className="p-3 bg-primary/10 text-primary rounded-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {getIconForCategory(rec.category)}
                </div>
                <div>
                  <CardTitle className="text-lg">{rec.category}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6 pt-2 space-y-4">
                <p className="text-muted-foreground leading-relaxed italic">
                  &quot;{rec.tip}&quot;
                </p>
                <div className="pt-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full uppercase">
                    <CheckCircle2 className="h-3 w-3" /> Actionable
                  </span>
                  <Button variant="ghost" size="sm" className="text-xs group-hover:translate-x-1 transition-transform">
                    Learn More <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && !error && (
        <section className="bg-accent/10 border-2 border-dashed border-accent/20 rounded-3xl p-10 text-center space-y-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <h3 className="text-2xl font-bold text-accent">Ready to Start?</h3>
            <p className="text-muted-foreground">
              Small changes lead to big results. Try picking just one of the recommendations above and commit to it for a week.
            </p>
          </div>
          <Button asChild size="lg" className="bg-accent hover:bg-accent/90 rounded-full px-12">
            <Link href="/challenges">Join a Challenge</Link>
          </Button>
        </section>
      )}
    </div>
  );
}
