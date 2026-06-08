"use client"

import { useEcoData } from '@/hooks/use-eco-data';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  Leaf, 
  Info, 
  ChevronRight, 
  AlertTriangle,
  History,
  Trash2
} from 'lucide-react';
import { calculateFootprint } from '@/lib/calculator-logic';

export default function DashboardPage() {
  const { history, getLatestResult, clearHistory, isLoaded } = useEcoData();
  const latestResult = getLatestResult();

  if (!isLoaded) return <div className="py-20 text-center">Loading your data...</div>;

  if (!latestResult) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 py-20 text-center">
        <div className="bg-primary/10 p-6 rounded-full">
          <Leaf className="h-12 w-12 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">No Data Yet</h2>
          <p className="text-muted-foreground max-w-md">
            Calculate your carbon footprint first to see your personalized dashboard and environmental impact statistics.
          </p>
        </div>
        <Button asChild size="lg" className="rounded-full px-8">
          <Link href="/calculator">Calculate Now</Link>
        </Button>
      </div>
    );
  }

  const pieData = [
    { name: 'Transport', value: latestResult.breakdown.transportation, color: 'hsl(var(--chart-1))' },
    { name: 'Energy', value: latestResult.breakdown.energy, color: 'hsl(var(--chart-2))' },
    { name: 'Diet', value: latestResult.breakdown.diet, color: 'hsl(var(--chart-3))' },
    { name: 'Waste', value: latestResult.breakdown.waste, color: 'hsl(var(--chart-4))' },
  ];

  const trendData = history.slice().reverse().map((entry, index) => {
    const res = calculateFootprint(entry);
    return {
      name: new Date(entry.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      total: res.totalMonthlyCo2
    };
  });

  const getCategoryColor = (cat: string) => {
    if (cat === 'Low') return 'text-emerald-500';
    if (cat === 'Medium') return 'text-amber-500';
    return 'text-rose-500';
  };

  const getScoreDescription = (total: number) => {
    if (total < 300) return "Excellent! Your footprint is well below average.";
    if (total < 600) return "Good, but there's room for improvement in your lifestyle.";
    return "Caution: Your footprint is above sustainable levels.";
  };

  return (
    <div className="space-y-8 pb-16">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold">Environmental Dashboard</h1>
          <p className="text-muted-foreground">Overview of your carbon impact and sustainability progress.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="rounded-full">
            <Link href="/recommendations" className="flex items-center gap-2">
              <Leaf className="h-4 w-4" /> Get AI Tips
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={clearHistory} className="text-destructive hover:bg-destructive/10 rounded-full">
            <Trash2 className="h-4 w-4 mr-2" /> Reset
          </Button>
        </div>
      </header>

      {/* Summary Stats */}
      <div className="bento-grid">
        <Card className="staggered-entry bg-primary text-primary-foreground border-none shadow-lg">
          <CardContent className="p-8 space-y-4">
            <p className="text-primary-foreground/80 font-medium">Monthly CO₂ Footprint</p>
            <div className="flex items-baseline gap-2">
              <span className="text-6xl font-bold">{latestResult.totalMonthlyCo2}</span>
              <span className="text-xl font-medium">kg CO₂e</span>
            </div>
            <div className="pt-4 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm font-medium">Updated just now</span>
            </div>
          </CardContent>
        </Card>

        <Card className="staggered-entry delay-1 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Footprint Category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className={`text-4xl font-bold ${getCategoryColor(latestResult.category)}`}>
              {latestResult.category} Impact
            </div>
            <p className="text-sm text-muted-foreground">
              {getScoreDescription(latestResult.totalMonthlyCo2)}
            </p>
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg text-sm">
              <Info className="h-4 w-4 text-primary" />
              Sustainable target: &lt; 250kg / month
            </div>
          </CardContent>
        </Card>

        <Card className="staggered-entry delay-2 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Equivalent Impact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-secondary/30 rounded-2xl text-center space-y-2">
                <span className="block text-2xl font-bold">{Math.round(latestResult.totalMonthlyCo2 / 21)}</span>
                <span className="text-xs text-muted-foreground uppercase font-bold">Trees Needed/Mo</span>
              </div>
              <div className="p-4 bg-secondary/30 rounded-2xl text-center space-y-2">
                <span className="block text-2xl font-bold">{Math.round(latestResult.totalMonthlyCo2 * 4.5)}</span>
                <span className="text-xs text-muted-foreground uppercase font-bold">Smartphones Charged</span>
              </div>
            </div>
            <p className="text-xs text-center text-muted-foreground italic">Approximate metrics for context</p>
          </CardContent>
        </Card>
      </div>

      {/* Visual Charts */}
      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Emission Breakdown</CardTitle>
            <CardDescription>Contribution by category</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 text-xs font-medium">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>History & Trends</CardTitle>
            <CardDescription>Tracking your total footprint over time</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {trendData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3} 
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 p-8">
                <div className="bg-muted p-4 rounded-full">
                  <History className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-sm max-w-xs">
                  We need at least two calculations to show a trend graph. Keep tracking!
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* History Table */}
      <Card className="shadow-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent History</CardTitle>
            <CardDescription>Your last 5 footprint assessments</CardDescription>
          </div>
          <History className="h-5 w-5 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-muted/50">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Transport</th>
                  <th className="px-6 py-3">Energy</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Total CO₂</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 5).map((entry, idx) => {
                  const res = calculateFootprint(entry);
                  return (
                    <tr key={idx} className="border-b border-border hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-medium">{new Date(entry.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4">{entry.transportationType}</td>
                      <td className="px-6 py-4">{entry.monthlyElectricityUsageKwh} kWh</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                          res.category === 'Low' ? 'bg-emerald-100 text-emerald-700' : 
                          res.category === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                        }`}>
                          {res.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold">{res.totalMonthlyCo2} kg</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
