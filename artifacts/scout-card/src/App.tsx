import { useEffect, useRef, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const queryClient = new QueryClient();

function ScoutApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    // Scroll down so card 2 peeks ~160px from the bottom
    el.scrollTop = 160;
  }, []);

  const handleReveal = () => {
    const el = containerRef.current;
    if (!el || revealed) return;
    setRevealed(true);
    // Scroll to reveal card 2 fully — it sits 24px from top of section 2
    el.scrollTo({ top: el.clientHeight - 24, behavior: "smooth" });
  };

  return (
    <div
      ref={containerRef}
      className="h-screen w-full overflow-y-scroll no-scrollbar"
      style={{
        backgroundImage: "url('/bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        scrollbarWidth: "none",
      }}
    >
      {/* Card 1 section — full viewport, card centered */}
      <div className="h-screen flex items-center justify-center px-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-3xl font-bold leading-tight">
              Hey, I'm Scout —<br />your AI job agent.
            </CardTitle>
            <CardDescription className="text-base mt-2">
              I scan thousands of jobs so you don't have to.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              size="lg"
              className="w-full rounded-2xl"
              onClick={handleReveal}
            >
              WTF are you talking about?
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Card 2 section — starts with a small top pad so it peeks */}
      <div className="h-screen flex flex-col justify-start pt-6 px-4">
        <Card className="w-full max-w-sm mx-auto">
          <CardHeader>
            <CardDescription className="text-lg leading-relaxed">
              For the next{" "}
              <strong className="text-foreground font-bold">3 days</strong>,
              I'll send you{" "}
              <strong className="text-foreground font-bold">
                3 matched jobs
              </strong>{" "}
              every morning — with a tailored resume built for each one.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="lg" className="w-full rounded-2xl">
              Okay! Let's start!
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ScoutApp />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
