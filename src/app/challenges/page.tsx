"use client"

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Trophy, ShieldCheck, Flame, Leaf, Wind, CheckCircle2, Circle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  reward: number;
  duration: string;
  category: 'Waste' | 'Transport' | 'Energy' | 'Diet';
}

const CHALLENGES: Challenge[] = [
  { id: '1', title: 'No Plastic Week', description: 'Avoid single-use plastics for 7 days. Use reusable bags and bottles.', difficulty: 'Medium', reward: 50, duration: '7 Days', category: 'Waste' },
  { id: '2', title: 'Public Transport Only', description: 'Replace all car trips with bus, train, or walking for 3 days.', difficulty: 'Hard', reward: 100, duration: '3 Days', category: 'Transport' },
  { id: '3', title: 'Save Electricity', description: 'Turn off all non-essential electronics for 5 hours daily.', difficulty: 'Easy', reward: 25, duration: '5 Days', category: 'Energy' },
  { id: '4', title: 'Plant a Tree', description: 'Plant a sapling in your local community or balcony.', difficulty: 'Easy', reward: 40, duration: '1 Day', category: 'Waste' },
  { id: '5', title: 'Meatless Monday', description: 'Eat only plant-based meals for an entire Monday.', difficulty: 'Easy', reward: 30, duration: '1 Day', category: 'Diet' },
  { id: '6', title: 'Zero Waste Grocery', description: 'Buy only bulk or unwrapped products for your next shop.', difficulty: 'Medium', reward: 60, duration: '1 Day', category: 'Waste' },
];

export default function ChallengesPage() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem('ecoecho_challenges');
    if (saved) {
      const data = JSON.parse(saved);
      setCompletedIds(data.completed || []);
      setTotalPoints(data.points || 0);
    }
  }, []);

  const toggleChallenge = (id: string, reward: number) => {
    const isCompleted = completedIds.includes(id);
    let newCompleted;
    let newPoints = totalPoints;

    if (isCompleted) {
      newCompleted = completedIds.filter(cid => cid !== id);
      newPoints -= reward;
    } else {
      newCompleted = [...completedIds, id];
      newPoints += reward;
      toast({
        title: "Challenge Completed!",
        description: `You earned ${reward} eco-points! Keep going!`,
      });
    }

    setCompletedIds(newCompleted);
    setTotalPoints(newPoints);
    localStorage.setItem('ecoecho_challenges', JSON.stringify({ completed: newCompleted, points: newPoints }));
  };

  const completionRate = Math.round((completedIds.length / CHALLENGES.length) * 100);

  return (
    <div className="space-y-12 pb-16">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-primary/5 p-8 rounded-3xl border border-primary/10">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold">
            <Trophy className="h-5 w-5" />
            Sustainability Rewards
          </div>
          <h1 className="text-4xl font-bold">Gamified Eco Challenges</h1>
          <p className="text-muted-foreground">Complete tasks to build habits and earn eco-points.</p>
        </div>
        <div className="bg-white dark:bg-card p-6 rounded-2xl shadow-md border border-border flex items-center gap-6 min-w-[200px]">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
            <Flame className="h-8 w-8" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase font-bold">Eco Points</div>
            <div className="text-3xl font-black">{totalPoints}</div>
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-xl font-bold">Your Progress</h2>
          <span className="text-sm font-bold text-primary">{completedIds.length} / {CHALLENGES.length} Completed</span>
        </div>
        <Progress value={completionRate} className="h-3" />
      </section>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CHALLENGES.map((challenge) => {
          const isDone = completedIds.includes(challenge.id);
          return (
            <Card 
              key={challenge.id} 
              className={cn(
                "relative flex flex-col justify-between overflow-hidden border-none shadow-md transition-all duration-300",
                isDone ? "bg-primary/5 ring-2 ring-primary/20 scale-[0.98]" : "bg-white dark:bg-card hover:shadow-xl hover:-translate-y-1"
              )}
            >
              {isDone && (
                <div className="absolute top-3 right-3 z-10">
                  <Badge className="bg-primary text-white gap-1 py-1 px-3 rounded-full">
                    <CheckCircle2 className="h-3 w-3" /> Completed
                  </Badge>
                </div>
              )}
              
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                   <div className={cn(
                     "p-2 rounded-lg",
                     challenge.category === 'Waste' ? "bg-rose-100 text-rose-600" :
                     challenge.category === 'Transport' ? "bg-blue-100 text-blue-600" :
                     challenge.category === 'Energy' ? "bg-amber-100 text-amber-600" :
                     "bg-emerald-100 text-emerald-600"
                   )}>
                     {challenge.category === 'Waste' && <Wind className="h-5 w-5" />}
                     {challenge.category === 'Transport' && <ShieldCheck className="h-5 w-5" />}
                     {challenge.category === 'Energy' && <Leaf className="h-5 w-5" />}
                     {challenge.category === 'Diet' && <Trophy className="h-5 w-5" />}
                   </div>
                   {!isDone && (
                     <Badge variant="outline" className="rounded-full">
                       {challenge.difficulty}
                     </Badge>
                   )}
                </div>
                <CardTitle className={cn(isDone && "text-muted-foreground")}>
                  {challenge.title}
                </CardTitle>
                <CardDescription className="line-clamp-2 mt-2">
                  {challenge.description}
                </CardDescription>
              </CardHeader>
              
              <CardFooter className="pt-4 border-t border-border flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground uppercase font-bold">Reward</span>
                  <span className="text-lg font-black text-primary">+{challenge.reward} pts</span>
                </div>
                <Button 
                  onClick={() => toggleChallenge(challenge.id, challenge.reward)}
                  variant={isDone ? "ghost" : "default"}
                  className={cn(
                    "rounded-full px-6 transition-all",
                    !isDone ? "bg-primary hover:bg-primary/90" : "text-primary hover:bg-primary/10"
                  )}
                >
                  {isDone ? "Completed!" : "Join Challenge"}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <section className="pt-12 text-center space-y-8">
        <div className="inline-block p-4 rounded-full bg-amber-500/10 text-amber-500 mb-4">
           <Trophy className="h-10 w-10" />
        </div>
        <h2 className="text-3xl font-bold">Unlock Badges</h2>
        <div className="flex flex-wrap justify-center gap-12 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
           <div className="flex flex-col items-center gap-2">
             <div className="w-20 h-20 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg">
               <Leaf className="h-10 w-10" />
             </div>
             <span className="text-xs font-bold uppercase tracking-wider">Eco Rookie</span>
           </div>
           <div className="flex flex-col items-center gap-2">
             <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white shadow-lg">
               <Wind className="h-10 w-10" />
             </div>
             <span className="text-xs font-bold uppercase tracking-wider">Air Guardian</span>
           </div>
           <div className="flex flex-col items-center gap-2">
             <div className="w-20 h-20 rounded-full bg-amber-500 flex items-center justify-center text-white shadow-lg">
               <Trophy className="h-10 w-10" />
             </div>
             <span className="text-xs font-bold uppercase tracking-wider">Sustain Master</span>
           </div>
        </div>
        <p className="text-muted-foreground text-sm">Keep completing challenges to unlock and display badges on your profile.</p>
      </section>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
