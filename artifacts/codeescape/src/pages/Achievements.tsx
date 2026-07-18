import { useListAchievements } from "@workspace/api-client-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Card, CardContent } from "../components/ui/card";
import { Award, Lock, Star, Trophy, Zap, Terminal, Code, Cpu } from "lucide-react";

export default function Achievements() {
  const { data: achievements, isLoading } = useListAchievements();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-8 max-w-6xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 w-48 bg-card rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-32 bg-card rounded-xl"></div>
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  const unlockedCount = achievements?.filter(a => a.isUnlocked).length || 0;
  const totalCount = achievements?.length || 0;
  const progress = totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0;

  return (
    <AppLayout>
      <div className="p-8 max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-3xl font-bold font-mono text-foreground uppercase tracking-tight flex items-center">
              <Award className="w-8 h-8 mr-3 text-chart-4 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" /> 
              Trophies & Badges
            </h1>
            <p className="text-muted-foreground text-sm font-mono mt-1">ACQUISITION PROGRESS</p>
          </div>
          
          <div className="w-full md:w-64 text-right">
            <div className="flex justify-between text-xs font-mono text-muted-foreground mb-2">
              <span>UNLOCKED</span>
              <span>{unlockedCount} / {totalCount}</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden border border-border">
              <div 
                className="h-full bg-chart-4 shadow-[0_0_8px_rgba(250,204,21,0.6)]"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {achievements?.map((ach) => (
            <Card 
              key={ach.id} 
              className={`border-border transition-all duration-300 relative overflow-hidden ${
                ach.isUnlocked 
                  ? "bg-card/60 hover:bg-card hover:border-chart-4/50 shadow-[0_4px_20px_-5px_rgba(0,0,0,0.5)]" 
                  : "bg-background/40 opacity-70 grayscale-[0.8]"
              }`}
            >
              {ach.isUnlocked && (
                <div className="absolute -top-10 -right-10 w-20 h-20 bg-chart-4/10 rounded-full blur-[20px] pointer-events-none"></div>
              )}
              
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 border ${
                    ach.isUnlocked 
                      ? "bg-chart-4/10 border-chart-4/30 text-chart-4 shadow-[0_0_15px_rgba(250,204,21,0.2)]" 
                      : "bg-muted border-muted-foreground/20 text-muted-foreground"
                  }`}>
                    {ach.isUnlocked ? (
                      <Trophy className="w-6 h-6" />
                    ) : (
                      <Lock className="w-5 h-5 opacity-50" />
                    )}
                  </div>
                  
                  <div>
                    <h3 className={`font-bold font-mono text-sm uppercase tracking-wide leading-tight ${ach.isUnlocked ? "text-foreground" : "text-muted-foreground"}`}>
                      {ach.name}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {ach.description}
                    </p>
                    {ach.isUnlocked && ach.unlockedAt && (
                      <div className="text-[9px] font-mono text-chart-4/70 mt-2 uppercase tracking-widest">
                        UNLOCKED: {new Date(ach.unlockedAt).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
