import { useGetRanking } from "@workspace/api-client-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Card, CardContent } from "../components/ui/card";
import { Trophy, Star, Shield, Terminal } from "lucide-react";

export default function Ranking() {
  const { data: ranking, isLoading } = useGetRanking();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-8 max-w-4xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 w-64 bg-card rounded"></div>
          <div className="h-96 bg-card rounded-xl"></div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-mono text-foreground uppercase tracking-tight flex items-center">
            <Trophy className="w-8 h-8 mr-3 text-chart-4 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" /> 
            Global Leaderboard
          </h1>
          <p className="text-muted-foreground text-sm font-mono mt-1">TOP OPERATIVES ACROSS ALL SECTORS</p>
        </div>
        
        <Card className="bg-card/50 backdrop-blur border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs font-mono uppercase tracking-widest text-muted-foreground bg-muted/50 border-b border-border">
                <tr>
                  <th className="px-6 py-4">Rank</th>
                  <th className="px-6 py-4">Operative</th>
                  <th className="px-6 py-4 text-center">Level</th>
                  <th className="px-6 py-4 text-right">Total XP</th>
                  <th className="px-6 py-4 text-right">Nodes Cleared</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ranking?.map((entry) => (
                  <tr 
                    key={entry.userId} 
                    className={`transition-colors hover:bg-muted/30 ${
                      entry.rank === 1 ? "bg-chart-4/5" :
                      entry.rank === 2 ? "bg-slate-300/5" :
                      entry.rank === 3 ? "bg-amber-600/5" : ""
                    }`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {entry.rank === 1 ? <Trophy className="w-5 h-5 text-chart-4 mr-2 drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]" /> :
                         entry.rank === 2 ? <Shield className="w-5 h-5 text-slate-300 mr-2 drop-shadow-[0_0_5px_rgba(203,213,225,0.8)]" /> :
                         entry.rank === 3 ? <Star className="w-5 h-5 text-amber-600 mr-2 drop-shadow-[0_0_5px_rgba(217,119,6,0.8)]" /> :
                         <span className="w-5 h-5 inline-flex items-center justify-center font-mono font-bold text-muted-foreground mr-2">{entry.rank}</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded bg-secondary/20 border border-secondary/30 flex items-center justify-center text-secondary mr-3 font-mono font-bold shadow-[0_0_5px_rgba(139,92,246,0.2)]">
                          {entry.avatar ? (
                            <img src={entry.avatar} alt="" className="w-full h-full object-cover rounded" />
                          ) : (
                            <Terminal className="w-4 h-4" />
                          )}
                        </div>
                        <span className="font-medium font-mono tracking-wide">{entry.username}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20">
                        {entry.level}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right font-mono text-primary font-bold">
                      {entry.totalXp.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right font-mono text-muted-foreground">
                      {entry.roomsCompleted}
                    </td>
                  </tr>
                ))}
                
                {(!ranking || ranking.length === 0) && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground font-mono text-sm">
                      NO DATA FOUND IN SYSTEM ARCHIVES
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
