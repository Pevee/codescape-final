import { useState, useRef, useEffect } from "react";
import { useParams, Link } from "wouter";
import { 
  useGetRoom, 
  useSubmitCode, 
  useGetHints, 
  useGetAiHelp,
  getGetRoomQueryKey,
  getGetHintsQueryKey,
  getGetUserProgressQueryKey,
  getGetProgressSummaryQueryKey,
  getListRoomsQueryKey,
  getGetRankingQueryKey,
  getGetProfileQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "../components/layout/AppLayout";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { ScrollArea } from "../components/ui/scroll-area";
import { 
  Terminal, Play, CheckCircle, XCircle, ArrowLeft, ArrowRight, 
  Lightbulb, ShieldAlert, Cpu, Sparkles, Star, Loader2 
} from "lucide-react";
import { toast } from "../hooks/use-toast";

interface ChatMessage {
  role: "user" | "ai" | "system";
  content: string;
  isError?: boolean;
}

export default function RoomCodeEditor() {
  const { worldId, roomId } = useParams<{ worldId: string, roomId: string }>();
  const wid = parseInt(worldId || "1", 10);
  const rid = parseInt(roomId || "1", 10);
  const queryClient = useQueryClient();

  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([{
    role: "system",
    content: "AI Assistant initialized. Waiting for input..."
  }]);
  const [chatInput, setChatInput] = useState("");
  const [revealedHints, setRevealedHints] = useState<number[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const { data: room, isLoading: isRoomLoading } = useGetRoom(wid, rid, {
    query: {
      enabled: !!wid && !!rid,
      queryKey: getGetRoomQueryKey(wid, rid)
    }
  });

  const { data: hints } = useGetHints(rid, {
    query: {
      enabled: !!rid,
      queryKey: getGetHintsQueryKey(rid)
    }
  });

  const submitMutation = useSubmitCode();
  const aiHelpMutation = useGetAiHelp();

  // Initialize code
  useEffect(() => {
    if (room && !code) {
      setCode(room.starterCode);
    }
  }, [room]);

  // Scroll chat to bottom
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleRunCode = () => {
    if (!code.trim()) return;
    
    setOutput("Executing sequence...\n");
    
    submitMutation.mutate(
      { roomId: rid, data: { code, language: "python" } },
      {
        onSuccess: (res) => {
          setLastResult(res);
          setOutput(res.output || (res.passed ? "Execution successful.\nAll tests passed." : "Execution completed with errors."));
          
          if (res.passed) {
            setShowSuccess(true);
            queryClient.invalidateQueries({ queryKey: getGetUserProgressQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetProgressSummaryQueryKey() });
            queryClient.invalidateQueries({ queryKey: getListRoomsQueryKey(wid) });
            queryClient.invalidateQueries({ queryKey: getGetRoomQueryKey(wid, rid) });
            queryClient.invalidateQueries({ queryKey: getGetRankingQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
          } else {
            if (res.feedback) {
              setChatMessages(prev => [...prev, {
                role: "system",
                content: res.feedback,
                isError: true
              }]);
            }
          }
        },
        onError: (err: any) => {
          setOutput(`SYSTEM ERROR: ${err?.error || "Unknown error during execution"}`);
          toast({
            title: "Execution Error",
            description: "Failed to run code. Check syntax.",
            variant: "destructive",
          });
        }
      }
    );
  };

  const handleAskAi = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!chatInput.trim() || !room) return;

    const userQ = chatInput;
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", content: userQ }]);

    aiHelpMutation.mutate(
      { data: { code, challenge: room.challenge, language: "python", question: userQ } },
      {
        onSuccess: (res) => {
          setChatMessages(prev => [...prev, { 
            role: "ai", 
            content: res.message 
          }]);
          
          if (res.suggestions && res.suggestions.length > 0) {
            setChatMessages(prev => [...prev, {
              role: "system",
              content: `Suggestions: \n${res.suggestions.map(s => `- ${s}`).join('\n')}`
            }]);
          }
        },
        onError: () => {
          setChatMessages(prev => [...prev, { 
            role: "system", 
            content: "CONNECTION FAILED: AI subsystem offline.",
            isError: true
          }]);
        }
      }
    );
  };

  const revealHint = () => {
    if (!hints) return;
    const nextHint = hints.find(h => !revealedHints.includes(h.id));
    if (nextHint) {
      setRevealedHints(prev => [...prev, nextHint.id]);
    }
  };

  if (isRoomLoading || !room) {
    return (
      <AppLayout>
        <div className="flex h-full items-center justify-center bg-background">
          <div className="animate-pulse flex flex-col items-center gap-4 text-primary">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="font-mono uppercase tracking-widest text-sm">Loading Environment...</span>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="h-full flex flex-col relative overflow-hidden bg-background">
        {/* Header */}
        <header className="h-14 border-b border-border bg-card/50 backdrop-blur flex items-center justify-between px-4 flex-shrink-0 z-10 relative">
          <div className="flex items-center gap-4">
            <Link href={`/worlds/${wid}`}>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Node {room.number}</span>
              <span className="text-muted-foreground">/</span>
              <h1 className="font-mono font-bold text-sm sm:text-base text-foreground uppercase tracking-tight">{room.name}</h1>
              {room.difficulty && (
                <span className={`ml-2 text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${
                  room.difficulty.toLowerCase() === 'easy' ? 'bg-chart-3/10 text-chart-3 border-chart-3/20' :
                  room.difficulty.toLowerCase() === 'medium' ? 'bg-chart-4/10 text-chart-4 border-chart-4/20' :
                  'bg-destructive/10 text-destructive border-destructive/20'
                }`}>
                  {room.difficulty}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="font-mono text-xs border-primary/30 text-primary hover:bg-primary/10 h-8 hidden sm:flex"
              onClick={() => {
                aiHelpMutation.mutate({ data: { code, challenge: room.challenge, language: "python", question: "Check my code for bugs." } }, {
                  onSuccess: (res) => {
                    setChatMessages(prev => [...prev, { role: "ai", content: res.message }]);
                  }
                });
              }}
              disabled={aiHelpMutation.isPending}
            >
              <Cpu className="w-3 h-3 mr-2" /> Analyze
            </Button>
            <Button 
              size="sm" 
              className="font-mono text-xs uppercase tracking-widest bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_10px_rgba(0,212,255,0.3)] h-8"
              onClick={handleRunCode}
              disabled={submitMutation.isPending}
            >
              {submitMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Play className="w-3 h-3 mr-2 fill-current" /> Execute</>}
            </Button>
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative z-10">
          
          {/* Left Panel: Description */}
          <div className="w-full lg:w-1/3 border-r border-border bg-card/30 flex flex-col overflow-hidden hidden md:flex">
            <ScrollArea className="flex-1 p-6">
              <h2 className="font-mono text-lg font-bold text-primary mb-4 uppercase">Mission Briefing</h2>
              
              <div className="prose prose-invert prose-p:text-sm prose-p:text-muted-foreground prose-h3:text-sm prose-h3:text-foreground prose-h3:font-mono prose-h3:uppercase prose-pre:bg-background prose-pre:border prose-pre:border-border max-w-none mb-8">
                <p>{room.description}</p>
                <div className="my-6 p-4 bg-background/50 border border-border rounded-lg border-l-4 border-l-secondary">
                  <h3 className="text-secondary mb-2 mt-0">Challenge Specification</h3>
                  <p className="whitespace-pre-wrap font-mono text-xs text-foreground/80">{room.challenge}</p>
                </div>
              </div>

              {hints && hints.length > 0 && (
                <div className="space-y-4 border-t border-border pt-6">
                  <h3 className="font-mono text-sm font-bold text-foreground flex items-center uppercase">
                    <Lightbulb className="w-4 h-4 mr-2 text-chart-4" /> Decrypted Intel
                  </h3>
                  
                  <div className="space-y-2">
                    {hints.map((hint, i) => {
                      const isRevealed = revealedHints.includes(hint.id) || hint.isRevealed;
                      return (
                        <div key={hint.id} className={`p-3 text-sm rounded border ${isRevealed ? "bg-card border-chart-4/30" : "bg-muted/30 border-dashed border-border"}`}>
                          {isRevealed ? (
                            <p className="text-muted-foreground whitespace-pre-wrap">{hint.text}</p>
                          ) : (
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest">Encrypted Data Block</span>
                              {revealedHints.length === i && (
                                <Button variant="ghost" size="sm" className="h-6 text-xs font-mono text-chart-4 hover:text-chart-4 hover:bg-chart-4/10" onClick={revealHint}>
                                  Decrypt
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Center Panel: Editor & Output */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#0a0a0a]">
            {/* Editor */}
            <div className="flex-1 relative flex flex-col">
              <div className="h-8 bg-background border-b border-border flex items-center px-4">
                <span className="font-mono text-[10px] text-muted-foreground tracking-widest uppercase">system_editor.py</span>
              </div>
              <div className="flex-1 relative">
                {/* Fake line numbers for aesthetics */}
                <div className="absolute left-0 top-0 bottom-0 w-10 bg-background/50 border-r border-border flex flex-col items-end py-4 pr-2 font-mono text-xs text-muted-foreground/30 pointer-events-none select-none">
                  {code.split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}
                </div>
                <Textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full h-full resize-none bg-transparent border-0 focus-visible:ring-0 rounded-none font-mono text-sm sm:text-base text-foreground p-4 pl-14 font-medium"
                  spellCheck={false}
                  placeholder="# Write your Python script here..."
                />
              </div>
            </div>

            {/* Terminal Output */}
            <div className="h-1/3 min-h-[150px] border-t border-border flex flex-col bg-background relative">
              <div className="h-8 border-b border-border flex items-center px-4 justify-between bg-card/30">
                <span className="font-mono text-[10px] text-primary tracking-widest uppercase flex items-center">
                  <Terminal className="w-3 h-3 mr-2" /> Output Console
                </span>
              </div>
              <div className="flex-1 p-4 overflow-y-auto font-mono text-sm whitespace-pre-wrap">
                {output ? (
                  <span className={submitMutation.isError || lastResult?.passed === false ? "text-destructive" : "text-chart-3"}>
                    {output}
                  </span>
                ) : (
                  <span className="text-muted-foreground/50">Ready for execution.</span>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: AI Chat */}
          <div className="w-full lg:w-80 border-l border-border bg-card/30 flex flex-col hidden xl:flex">
            <div className="h-10 border-b border-border flex items-center px-4 bg-secondary/5">
              <span className="font-mono text-[10px] text-secondary tracking-widest uppercase flex items-center font-bold">
                <Sparkles className="w-3 h-3 mr-2" /> AI Co-Pilot
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={chatScrollRef}>
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[90%] p-3 rounded-lg text-sm ${
                    msg.role === 'user' 
                      ? 'bg-primary/20 border border-primary/30 text-foreground' 
                      : msg.role === 'system'
                      ? msg.isError ? 'bg-destructive/10 border border-destructive/30 text-destructive font-mono text-xs' : 'bg-muted border border-border text-muted-foreground font-mono text-xs'
                      : 'bg-secondary/10 border border-secondary/30 text-foreground'
                  }`}>
                    {msg.role !== 'user' && msg.role !== 'system' && (
                      <div className="flex items-center gap-1.5 mb-1 opacity-70">
                        <Cpu className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase tracking-widest">CodeEscape AI</span>
                      </div>
                    )}
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  </div>
                </div>
              ))}
              {aiHelpMutation.isPending && (
                <div className="flex items-start">
                  <div className="max-w-[90%] p-3 rounded-lg bg-secondary/5 border border-secondary/20 text-muted-foreground text-sm flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-secondary" /> Processing...
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-3 border-t border-border bg-background">
              <form onSubmit={handleAskAi} className="flex gap-2">
                <Input 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask for hints or explain code..."
                  className="bg-card border-border font-mono text-xs h-9"
                  disabled={aiHelpMutation.isPending}
                />
                <Button type="submit" size="icon" className="h-9 w-9 bg-secondary text-secondary-foreground hover:bg-secondary/90 shrink-0" disabled={aiHelpMutation.isPending || !chatInput.trim()}>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Success Overlay */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm p-4">
          <div className="max-w-md w-full bg-card border-2 border-chart-3 shadow-[0_0_50px_rgba(16,185,129,0.3)] rounded-xl p-8 text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-chart-3/20 border-2 border-chart-3 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(16,185,129,0.5)]">
              <CheckCircle className="w-10 h-10 text-chart-3" />
            </div>
            <h2 className="text-2xl font-bold font-mono text-foreground uppercase tracking-tight mb-2">Sequence Completed</h2>
            <p className="text-muted-foreground text-sm mb-6">Security protocols bypassed successfully.</p>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-background border border-border rounded-lg p-4">
                <div className="text-xs font-mono text-muted-foreground uppercase mb-1">XP Earned</div>
                <div className="text-2xl font-bold text-primary">+{lastResult?.xpEarned || 0}</div>
              </div>
              <div className="bg-background border border-border rounded-lg p-4">
                <div className="text-xs font-mono text-muted-foreground uppercase mb-1">Rating</div>
                <div className="flex items-center justify-center gap-1 mt-1">
                  {[1, 2, 3].map(star => (
                    <Star 
                      key={star} 
                      className={`w-6 h-6 ${star <= (lastResult?.starsEarned || 3) ? "fill-chart-4 text-chart-4 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]" : "text-muted"}`} 
                    />
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex gap-4">
              <Button variant="outline" className="flex-1 font-mono uppercase tracking-widest" onClick={() => setShowSuccess(false)}>
                Review Code
              </Button>
              <Link href={`/worlds/${wid}`} className="flex-1 block">
                <Button className="w-full font-mono uppercase tracking-widest bg-chart-3 text-chart-3-foreground hover:bg-chart-3/90">
                  Next Node
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
