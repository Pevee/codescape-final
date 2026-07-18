import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Terminal, ShieldAlert, Cpu } from "lucide-react";
import { getGetMeQueryKey } from "@workspace/api-client-react";

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(1, { message: "Password is required" }),
});

const registerSchema = z.object({
  username: z.string().min(3, { message: "Username must be at least 3 characters" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: "", email: "", password: "" },
  });

  const onLoginSubmit = (values: z.infer<typeof loginSchema>) => {
    loginMutation.mutate({ data: values }, {
      onSuccess: (data) => {
        queryClient.setQueryData(getGetMeQueryKey(), data.user);
        setLocation("/dashboard");
      }
    });
  };

  const onRegisterSubmit = (values: z.infer<typeof registerSchema>) => {
    registerMutation.mutate({ data: values }, {
      onSuccess: (data) => {
        queryClient.setQueryData(getGetMeQueryKey(), data.user);
        setLocation("/dashboard");
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      <div className="w-full max-w-md relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-card border-2 border-primary/50 rounded-xl flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(0,212,255,0.3)]">
            <Terminal className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold font-mono tracking-tighter text-primary uppercase text-shadow-glow">CodeEscape AI</h1>
          <p className="text-muted-foreground mt-2 text-sm uppercase tracking-widest font-mono text-center">
            Initialize learning sequence
          </p>
        </div>

        <Card className="border-border bg-card/80 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
          
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "login" | "register")} className="w-full">
            <CardHeader className="pb-0">
              <TabsList className="grid w-full grid-cols-2 bg-muted/50 border border-border">
                <TabsTrigger value="login" className="data-[state=active]:bg-card data-[state=active]:text-primary font-mono text-xs uppercase tracking-wider">Access</TabsTrigger>
                <TabsTrigger value="register" className="data-[state=active]:bg-card data-[state=active]:text-secondary font-mono text-xs uppercase tracking-wider">Register</TabsTrigger>
              </TabsList>
            </CardHeader>
            
            <CardContent className="pt-6">
              <TabsContent value="login" className="mt-0 space-y-4">
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="font-mono text-xs uppercase text-muted-foreground">User ID (Email)</Label>
                    <div className="relative">
                      <Cpu className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="login-email" 
                        type="email" 
                        placeholder="hacker@university.edu" 
                        className="pl-9 font-mono bg-background/50 focus-visible:ring-primary/50 border-border"
                        {...loginForm.register("email")}
                      />
                    </div>
                    {loginForm.formState.errors.email && (
                      <p className="text-destructive text-xs font-mono">{loginForm.formState.errors.email.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="login-password" className="font-mono text-xs uppercase text-muted-foreground">Passcode</Label>
                    <div className="relative">
                      <ShieldAlert className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="login-password" 
                        type="password" 
                        className="pl-9 font-mono bg-background/50 focus-visible:ring-primary/50 border-border"
                        {...loginForm.register("password")}
                      />
                    </div>
                    {loginForm.formState.errors.password && (
                      <p className="text-destructive text-xs font-mono">{loginForm.formState.errors.password.message}</p>
                    )}
                  </div>

                  {loginMutation.error && (
                    <div className="p-3 bg-destructive/10 border border-destructive/30 rounded text-destructive text-xs font-mono">
                      {loginMutation.error.error || "Authentication failed. Try again."}
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full font-mono uppercase tracking-widest bg-primary/10 text-primary border border-primary/50 hover:bg-primary hover:text-primary-foreground transition-all duration-300 shadow-[0_0_15px_rgba(0,212,255,0.2)] hover:shadow-[0_0_25px_rgba(0,212,255,0.5)]"
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? "Authenticating..." : "Initialize Session"}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="register" className="mt-0 space-y-4">
                <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-username" className="font-mono text-xs uppercase text-muted-foreground">Codename</Label>
                    <div className="relative">
                      <Terminal className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="register-username" 
                        placeholder="neo_coder" 
                        className="pl-9 font-mono bg-background/50 focus-visible:ring-secondary/50 border-border"
                        {...registerForm.register("username")}
                      />
                    </div>
                    {registerForm.formState.errors.username && (
                      <p className="text-destructive text-xs font-mono">{registerForm.formState.errors.username.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-email" className="font-mono text-xs uppercase text-muted-foreground">Comms Link (Email)</Label>
                    <div className="relative">
                      <Cpu className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="register-email" 
                        type="email" 
                        placeholder="hacker@university.edu" 
                        className="pl-9 font-mono bg-background/50 focus-visible:ring-secondary/50 border-border"
                        {...registerForm.register("email")}
                      />
                    </div>
                    {registerForm.formState.errors.email && (
                      <p className="text-destructive text-xs font-mono">{registerForm.formState.errors.email.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="register-password" className="font-mono text-xs uppercase text-muted-foreground">Passcode</Label>
                    <div className="relative">
                      <ShieldAlert className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="register-password" 
                        type="password" 
                        className="pl-9 font-mono bg-background/50 focus-visible:ring-secondary/50 border-border"
                        {...registerForm.register("password")}
                      />
                    </div>
                    {registerForm.formState.errors.password && (
                      <p className="text-destructive text-xs font-mono">{registerForm.formState.errors.password.message}</p>
                    )}
                  </div>

                  {registerMutation.error && (
                    <div className="p-3 bg-destructive/10 border border-destructive/30 rounded text-destructive text-xs font-mono">
                      {registerMutation.error.error || "Registration failed. Try again."}
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full font-mono uppercase tracking-widest bg-secondary/10 text-secondary border border-secondary/50 hover:bg-secondary hover:text-secondary-foreground transition-all duration-300 shadow-[0_0_15px_rgba(139,92,246,0.2)] hover:shadow-[0_0_25px_rgba(139,92,246,0.5)]"
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending ? "Generating Profile..." : "Create Profile"}
                  </Button>
                </form>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
        
        <div className="mt-8 text-center">
          <p className="text-xs text-muted-foreground/50 font-mono">ENCRYPTED CONNECTION ESTABLISHED</p>
        </div>
      </div>
    </div>
  );
}
