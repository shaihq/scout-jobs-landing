import { useLayoutEffect, useRef, useState } from "react";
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

const PEEK_PX = 180;

function ScoutApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [revealScrollTop, setRevealScrollTop] = useState(0);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const card2 = card2Ref.current;
    if (!container || !card2) return;

    const viewportH = container.clientHeight;
    const card2Top = card2.offsetTop;
    const card2H = card2.offsetHeight;

    // Scroll target to center card 2 in the viewport
    const target = card2Top + card2H / 2 - viewportH / 2;
    setRevealScrollTop(target);
  }, []);

  const handleReveal = () => {
    const container = containerRef.current;
    if (!container || revealed) return;
    setRevealed(true);
    container.scrollTo({ top: revealScrollTop, behavior: "smooth" });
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
      {/* Section 1 — full viewport height, card 1 centered at scrollTop=0 */}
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

      {/* Section 2 — pulled up by PEEK_PX so card 2 peeks at the bottom initially */}
      <div
        className="flex items-start justify-center px-4"
        style={{ marginTop: -PEEK_PX, paddingTop: 0, minHeight: "100vh" }}
      >
        <div ref={card2Ref} className="w-full max-w-sm">
          <Card>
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
              <Button
                variant="outline"
                size="lg"
                className="w-full rounded-2xl"
              >
                Okay! Let's start!
              </Button>
            </CardContent>
          </Card>
        </div>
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
