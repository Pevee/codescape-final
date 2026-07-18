import { useGetWorld, useListRooms, getGetWorldQueryKey, getListRoomsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Lock, Unlock, ArrowLeft, Terminal, Star, CheckCircle, Circle } from "lucide-react";
import { Link, useParams } from "wouter";

export default function WorldDetail() {
  const { worldId } = useParams<{ worldId: string }>();
  const id = parseInt(worldId || "1", 10);
  
  const { data: world, isLoading: isWorldLoading } = useGetWorld(id, {
    query: {
      enabled: !!id,
      queryKey: getGetWorldQueryKey(id)
    }
  });

  const { data: rooms, isLoading: isRoomsLoading } = useListRooms(id, {
    query: {
      enabled: !!id,
      queryKey: getListRoomsQueryKey(id)
    }
  });

  if (isWorldLoading || isRoomsLoading) {
    return (
      <AppLayout>
        <div className="p-8 max-w-4xl mx-auto space-y-6 animate-pulse">
          <div className="h-8 w-24 bg-card rounded"></div>
          <div className="h-32 bg-card rounded-xl"></div>
          <div className="space-y-4 mt-8">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-card rounded-lg"></div>
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!world) {
    return (
      <AppLayout>
        <div className="p-8 max-w-4xl mx-auto text-center">
          <h1 className="text-2xl font-mono text-destructive">Sector Not Found</h1>
          <Link href="/worlds">
            <Button variant="outline" className="mt-4">Return to Sectors</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const completedRooms = rooms?.filter(r => r.isCompleted).length || 0;
  const totalRooms = rooms?.length || 0;
  const progress = totalRooms > 0 ? (completedRooms / totalRooms) * 100 : 0;

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        <div>
          <Link href="/worlds" className="inline-flex items-center text-sm font-mono text-muted-foreground hover:text-primary transition-colors mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Sectors
          </Link>
          
          <Card className="bg-card/60 backdrop-blur border-primary/30 shadow-[0_0_30px_rgba(0,212,255,0.05)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none"></div>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardDescription className="font-mono text-xs uppercase tracking-widest text-primary mb-1">Sector {world.id}</CardDescription>
                  <CardTitle className="text-3xl font-bold font-mono uppercase tracking-tight">{world.name}</CardTitle>
                </div>
                <div className="hidden sm:block text-right">
                  <div className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-1">Sector Progress</div>
                  <div className="text-2xl font-bold font-mono text-primary">{progress.toFixed(0)}%</div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground max-w-2xl mb-6">{world.description}</p>
              
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {world.concepts.map(concept => (
                    <span key={concept} className="text-xs font-mono bg-secondary/10 text-secondary border border-secondary/20 px-2 py-1 rounded">
                      {concept}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <h2 className="text-xl font-bold font-mono uppercase tracking-widest border-b border-border pb-2 mb-6">Nodes ({totalRooms})</h2>
          
          <div className="space-y-4">
            {rooms?.map((room, idx) => (
              <Card 
                key={room.id} 
                className={`bg-card/40 border-border transition-all duration-300 ${
                  room.isLocked ? "opacity-60" : "hover:border-primary/40 hover:bg-card/60"
                }`}
              >
                <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center border flex-shrink-0 ${
                      room.isCompleted 
                        ? "bg-chart-3/10 border-chart-3/30 text-chart-3 shadow-[0_0_10px_rgba(16,185,129,0.2)]" 
                        : room.isLocked
                        ? "bg-muted/20 border-muted/30 text-muted-foreground"
                        : "bg-primary/10 border-primary/30 text-primary shadow-[0_0_10px_rgba(0,212,255,0.2)]"
                    }`}>
                      {room.isCompleted ? <CheckCircle className="w-6 h-6" /> : room.isLocked ? <Lock className="w-6 h-6" /> : <Terminal className="w-6 h-6" />}
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-mono text-sm text-muted-foreground uppercase">Node {room.number}</span>
                        {room.difficulty && (
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border uppercase tracking-wider ${
                            room.difficulty.toLowerCase() === 'easy' ? 'bg-chart-3/10 text-chart-3 border-chart-3/20' :
                            room.difficulty.toLowerCase() === 'medium' ? 'bg-chart-4/10 text-chart-4 border-chart-4/20' :
                            'bg-destructive/10 text-destructive border-destructive/20'
                          }`}>
                            {room.difficulty}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold font-mono">{room.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-1 mt-1">{room.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="flex gap-1">
                      {[1, 2, 3].map(star => (
                        <Star 
                          key={star} 
                          className={`w-5 h-5 ${star <= room.stars ? "fill-chart-4 text-chart-4 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]" : "text-muted border-muted"}`} 
                        />
                      ))}
                    </div>
                    
                    {!room.isLocked ? (
                      <Link href={`/worlds/${world.id}/rooms/${room.id}`}>
                        <Button className={`font-mono uppercase tracking-widest ${
                          room.isCompleted 
                            ? "bg-background border border-border text-foreground hover:bg-muted" 
                            : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_10px_rgba(0,212,255,0.3)]"
                        }`}>
                          {room.isCompleted ? "Replay" : "Infiltrate"}
                        </Button>
                      </Link>
                    ) : (
                      <Button disabled variant="outline" className="font-mono border-dashed text-muted-foreground">
                        Locked
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
