import { useListWorlds } from "@workspace/api-client-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Lock, Unlock, ArrowRight, Server, Database, Globe, Network, Cpu } from "lucide-react";
import { Link } from "wouter";

const ThemeIcons: Record<string, any> = {
  "hacker": Terminal,
  "space": Globe,
  "robotics": Cpu,
  "logic": Network,
  "sustainable": Database,
};

function Terminal(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" x2="20" y1="19" y2="19" />
    </svg>
  );
}

export default function Worlds() {
  const { data: worlds, isLoading } = useListWorlds();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-8 max-w-6xl mx-auto space-y-8 animate-pulse">
          <div className="h-10 w-64 bg-card rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-card rounded-xl"></div>
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-8 max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-mono text-foreground uppercase tracking-tight">World Selection</h1>
          <p className="text-muted-foreground text-sm font-mono mt-1">AVAILABLE SECTORS FOR INFILTRATION</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {worlds?.map((world) => {
            const Icon = ThemeIcons[world.theme.toLowerCase()] || Server;
            
            return (
              <Card 
                key={world.id} 
                className={`bg-card/40 backdrop-blur border-border transition-all duration-300 relative overflow-hidden group ${
                  world.isLocked ? "opacity-75 grayscale-[0.5]" : "hover:border-primary/50 hover:shadow-[0_0_20px_rgba(0,212,255,0.15)] cursor-pointer"
                }`}
              >
                <div className={`absolute top-0 left-0 w-1 h-full ${world.isLocked ? "bg-muted" : "bg-primary"}`}></div>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start mb-2">
                    <div className={`p-3 rounded-lg border ${world.isLocked ? "bg-muted/20 border-muted/30 text-muted-foreground" : "bg-primary/10 border-primary/20 text-primary"}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    {world.isLocked ? (
                      <div className="bg-background/80 p-1.5 rounded text-muted-foreground border border-border">
                        <Lock className="w-4 h-4" />
                      </div>
                    ) : (
                      <div className="bg-primary/10 p-1.5 rounded text-primary border border-primary/20">
                        <Unlock className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  <CardTitle className="font-mono text-xl">{world.name}</CardTitle>
                  <CardDescription className="font-mono text-xs uppercase tracking-wider">Sector {world.id}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4 h-10">
                    {world.description}
                  </p>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs font-mono text-muted-foreground">
                      <span>Progress</span>
                      <span>{world.completedRooms} / {world.totalRooms} Rooms</span>
                    </div>
                    <div className="relative h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div 
                        className={`absolute top-0 left-0 h-full transition-all duration-500 ${world.isLocked ? "bg-muted-foreground/50" : "bg-primary shadow-[0_0_8px_rgba(0,212,255,0.6)]"}`}
                        style={{ width: `${world.totalRooms > 0 ? (world.completedRooms / world.totalRooms) * 100 : 0}%` }}
                      ></div>
                    </div>
                    
                    {!world.isLocked ? (
                      <Link href={`/worlds/${world.id}`} className="block mt-4">
                        <Button className="w-full font-mono uppercase tracking-widest bg-primary/10 text-primary border border-primary/30 hover:bg-primary hover:text-primary-foreground group-hover:shadow-[0_0_15px_rgba(0,212,255,0.3)]">
                          Enter Sector <ArrowRight className="ml-2 w-4 h-4" />
                        </Button>
                      </Link>
                    ) : (
                      <Button disabled variant="outline" className="w-full mt-4 font-mono text-muted-foreground border-dashed">
                        Locked
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
