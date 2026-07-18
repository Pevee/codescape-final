import { useGetProgressSummary, useGetUserProgress } from "@workspace/api-client-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Button } from "../components/ui/button";
import { Terminal, Trophy, Zap, Cpu, Star, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: summary, isLoading: isSummaryLoading } = useGetProgressSummary();
  const { data: progress, isLoading: isProgressLoading } = useGetUserProgress();

  if (isSummaryLoading || isProgressLoading) {
    return (
      <AppLayout>
        <div className="p-8 space-y-6 animate-pulse">
          <div className="h-10 w-64 bg-card rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-card rounded-xl"></div>
            ))}
          </div>
          <div className="h-64 bg-card rounded-xl"></div>
        </div>
      </AppLayout>
    );
  }

  const nextWorld = progress?.worldProgress?.find(w => w.percentage < 100) || progress?.worldProgress?.[0];

  return (
    <AppLayout>
      <div className="p-8 max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-mono text-foreground uppercase tracking-tight">Main Terminal</h1>
            <p className="text-muted-foreground text-sm font-mono mt-1">SYSTEM STATUS: ONLINE // WELCOME BACK</p>
          </div>
          <Link href={`/worlds/${nextWorld?.worldId || 1}`} className="block">
            <Button className="font-mono uppercase tracking-widest bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(0,212,255,0.4)]">
              Continue Mission <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card/50 backdrop-blur border-border overflow-hidden relative">
            <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-bl-full pointer-events-none"></div>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg border border-primary/20 text-primary">
                  <Terminal className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-mono text-muted-foreground uppercase">Current Level</p>
                  <p className="text-3xl font-bold text-foreground">{summary?.currentLevel || 1}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-border overflow-hidden relative">
            <div className="absolute top-0 right-0 w-16 h-16 bg-secondary/10 rounded-bl-full pointer-events-none"></div>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-secondary/10 rounded-lg border border-secondary/20 text-secondary">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-mono text-muted-foreground uppercase">Total XP</p>
                  <p className="text-3xl font-bold text-foreground">{summary?.totalXp || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-border overflow-hidden relative">
            <div className="absolute top-0 right-0 w-16 h-16 bg-chart-3/10 rounded-bl-full pointer-events-none"></div>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-chart-3/10 rounded-lg border border-chart-3/20 text-chart-3">
                  <Cpu className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-mono text-muted-foreground uppercase">Rooms Cleared</p>
                  <p className="text-3xl font-bold text-foreground">{summary?.roomsCompleted || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-border overflow-hidden relative">
            <div className="absolute top-0 right-0 w-16 h-16 bg-chart-4/10 rounded-bl-full pointer-events-none"></div>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-chart-4/10 rounded-lg border border-chart-4/20 text-chart-4">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-mono text-muted-foreground uppercase">Current Streak</p>
                  <p className="text-3xl font-bold text-foreground">{summary?.currentStreak || 0} Days</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Level Progress */}
        <Card className="bg-card/50 backdrop-blur border-border">
          <CardHeader className="pb-2">
            <CardTitle className="font-mono uppercase tracking-wider text-sm text-primary flex items-center">
              <Star className="w-4 h-4 mr-2" /> Level Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between text-xs font-mono text-muted-foreground mb-2">
              <span>LVL {summary?.currentLevel || 1}</span>
              <span>{summary?.xpToNextLevel} XP to Next</span>
              <span>LVL {(summary?.currentLevel || 1) + 1}</span>
            </div>
            <div className="relative h-4 w-full bg-muted rounded-full overflow-hidden border border-border">
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary/50 to-primary shadow-[0_0_10px_rgba(0,212,255,0.5)] transition-all duration-1000 ease-out"
                style={{ width: `${Math.min(100, Math.max(0, 100 - ((summary?.xpToNextLevel || 100) / 1000 * 100)))}%` }} // rough approx for now
              ></div>
            </div>
          </CardContent>
        </Card>

        {/* World Sectors */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold font-mono uppercase tracking-widest border-b border-border pb-2 inline-block">Active Sectors</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {progress?.worldProgress?.map((world, idx) => (
              <Card key={world.worldId} className="bg-card/40 border-border hover:border-primary/50 transition-all duration-300 group">
                <CardHeader>
                  <CardTitle className="font-mono text-lg truncate flex items-center justify-between">
                    <span>{world.worldName}</span>
                    <span className="text-xs text-muted-foreground">{world.completedRooms}/{world.totalRooms}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="relative h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div 
                        className="absolute top-0 left-0 h-full bg-secondary shadow-[0_0_8px_rgba(139,92,246,0.6)] transition-all duration-500"
                        style={{ width: `${world.percentage}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-mono text-secondary">{world.percentage}% Complete</span>
                      <Link href={`/worlds/${world.worldId}`} className="block">
                        <Button variant="outline" size="sm" className="font-mono text-xs h-8 border-secondary/30 text-secondary hover:bg-secondary hover:text-secondary-foreground">
                          Enter Sector
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
