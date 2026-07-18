import { useState } from "react";
import { useGetProfile, useUpdateProfile, getGetProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "../components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { User, Shield, Terminal, Zap, Clock, Award, Save, Loader2 } from "lucide-react";
import { toast } from "../hooks/use-toast";

export default function Profile() {
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useGetProfile();
  const updateMutation = useUpdateProfile();
  
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [username, setUsername] = useState("");

  if (isLoading || !profile) {
    return (
      <AppLayout>
        <div className="p-8 max-w-4xl mx-auto space-y-6 animate-pulse">
          <div className="h-10 w-48 bg-card rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-64 bg-card rounded-xl"></div>
            <div className="md:col-span-2 h-64 bg-card rounded-xl"></div>
          </div>
        </div>
      </AppLayout>
    );
  }

  const handleEditToggle = () => {
    if (!isEditing) {
      setBio(profile.bio || "");
      setUsername(profile.username || "");
    }
    setIsEditing(!isEditing);
  };

  const handleSave = () => {
    updateMutation.mutate({ data: { bio, username } }, {
      onSuccess: () => {
        setIsEditing(false);
        queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
        toast({
          title: "Profile Updated",
          description: "Your operative dossier has been synchronized.",
        });
      },
      onError: () => {
        toast({
          title: "Update Failed",
          description: "Error syncing with main server.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold font-mono text-foreground uppercase tracking-tight">Operative Profile</h1>
            <p className="text-muted-foreground text-sm font-mono mt-1">PERSONNEL DOSSIER</p>
          </div>
          <Button 
            variant={isEditing ? "default" : "outline"} 
            className="font-mono uppercase tracking-widest text-xs h-8"
            onClick={isEditing ? handleSave : handleEditToggle}
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin mr-2" /> : null}
            {isEditing ? <><Save className="w-3 h-3 mr-2" /> Save Changes</> : "Edit Dossier"}
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-card/40 border-border relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[40px] pointer-events-none"></div>
            <CardContent className="p-6 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-2xl bg-secondary/10 border-2 border-secondary/30 flex items-center justify-center text-secondary mb-4 shadow-[0_0_20px_rgba(139,92,246,0.2)]">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <User className="w-10 h-10" />
                )}
              </div>
              
              {isEditing ? (
                <div className="w-full space-y-2 text-left mb-4">
                  <Label className="text-xs font-mono uppercase text-muted-foreground">Codename</Label>
                  <Input 
                    value={username} 
                    onChange={e => setUsername(e.target.value)} 
                    className="font-mono text-sm bg-background border-border h-8"
                  />
                </div>
              ) : (
                <h2 className="text-xl font-bold font-mono uppercase tracking-wide mb-1 text-foreground">{profile.username}</h2>
              )}
              
              <div className="inline-flex items-center px-3 py-1 rounded bg-primary/10 text-primary border border-primary/20 font-mono text-sm font-bold mb-4 shadow-[0_0_10px_rgba(0,212,255,0.2)]">
                LVL {profile.level}
              </div>
              
              <div className="w-full space-y-1 mb-6">
                <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                  <span>{profile.xp} XP</span>
                  <span>{profile.xpToNextLevel} TO NEXT</span>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary shadow-[0_0_8px_rgba(0,212,255,0.8)] w-[60%]"></div>
                </div>
              </div>
              
              <div className="w-full pt-4 border-t border-border text-left">
                {isEditing ? (
                  <div className="space-y-2">
                    <Label className="text-xs font-mono uppercase text-muted-foreground">Bio</Label>
                    <Textarea 
                      value={bio} 
                      onChange={e => setBio(e.target.value)} 
                      className="font-mono text-xs bg-background border-border min-h-[80px] resize-none"
                    />
                  </div>
                ) : (
                  <>
                    <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Classification Bio</h3>
                    <p className="text-sm text-foreground/80 font-mono">
                      {profile.bio || "No data provided. Operative remains classified."}
                    </p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
          
          <div className="md:col-span-2 space-y-6">
            <Card className="bg-card/40 border-border">
              <CardHeader className="pb-4 border-b border-border/50">
                <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center">
                  <Terminal className="w-4 h-4 mr-2 text-primary" /> Service Record
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-border/50">
                  <div className="p-6 flex flex-col items-center text-center">
                    <Shield className="w-5 h-5 text-chart-3 mb-2 opacity-80" />
                    <span className="text-2xl font-bold font-mono text-foreground">{profile.stats.roomsCompleted}</span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Nodes Cleared</span>
                  </div>
                  <div className="p-6 flex flex-col items-center text-center">
                    <Zap className="w-5 h-5 text-chart-4 mb-2 opacity-80" />
                    <span className="text-2xl font-bold font-mono text-foreground">{profile.stats.currentStreak}</span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Day Streak</span>
                  </div>
                  <div className="p-6 flex flex-col items-center text-center">
                    <Terminal className="w-5 h-5 text-primary mb-2 opacity-80" />
                    <span className="text-2xl font-bold font-mono text-foreground">{profile.stats.codesExecuted}</span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Executions</span>
                  </div>
                  <div className="p-6 flex flex-col items-center text-center">
                    <Clock className="w-5 h-5 text-secondary mb-2 opacity-80" />
                    <span className="text-2xl font-bold font-mono text-foreground">{profile.stats.daysPlayed}</span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">Active Days</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/40 border-border">
              <CardHeader className="pb-4 border-b border-border/50">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center">
                    <Award className="w-4 h-4 mr-2 text-chart-4" /> Recent Trophies
                  </CardTitle>
                  <span className="text-xs font-mono text-muted-foreground">
                    {profile.achievements.filter(a => a.isUnlocked).length} / {profile.achievements.length} UNLOCKED
                  </span>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {profile.achievements.filter(a => a.isUnlocked).slice(0, 4).map(ach => (
                    <div key={ach.id} className="flex items-start gap-3 p-3 bg-background/50 border border-border rounded-lg">
                      <div className="w-10 h-10 rounded bg-chart-4/10 border border-chart-4/30 flex items-center justify-center text-chart-4 shrink-0 shadow-[0_0_10px_rgba(250,204,21,0.15)]">
                        <Award className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold font-mono text-foreground">{ach.name}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{ach.description}</p>
                      </div>
                    </div>
                  ))}
                  
                  {profile.achievements.filter(a => a.isUnlocked).length === 0 && (
                    <div className="col-span-2 text-center p-4 text-sm font-mono text-muted-foreground">
                      NO TROPHIES ACQUIRED YET
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
