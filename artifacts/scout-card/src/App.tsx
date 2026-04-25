import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
const MAX_BLUR = 10;

function ScoutApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const revealScrollTopRef = useRef(0);
  const [revealed, setRevealed] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const card2 = card2Ref.current;
    if (!container || !card2) return;

    const viewportH = container.clientHeight;
    const card2Top = card2.offsetTop;
    const card2H = card2.offsetHeight;

    revealScrollTopRef.current = card2Top + card2H / 2 - viewportH / 2;
  }, []);

  // Track scroll progress 0→1 between the two card centers
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const max = revealScrollTopRef.current;
      if (max <= 0) return;
      const progress = Math.min(Math.max(container.scrollTop / max, 0), 1);
      setScrollProgress(progress);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const handleReveal = () => {
    const container = containerRef.current;
    if (!container || revealed) return;
    setRevealed(true);
    container.scrollTo({ top: revealScrollTopRef.current, behavior: "smooth" });
  };

  // Card 1: sharp → blurred as we scroll away
  const card1Style = {
    filter: `blur(${scrollProgress * MAX_BLUR}px)`,
    opacity: 1 - scrollProgress * 0.45,
    transition: "filter 0.05s linear, opacity 0.05s linear",
    willChange: "filter, opacity",
  };

  // Card 2: blurred → sharp as it comes into focus
  const card2Style = {
    filter: `blur(${(1 - scrollProgress) * MAX_BLUR}px)`,
    opacity: 0.55 + scrollProgress * 0.45,
    transition: "filter 0.05s linear, opacity 0.05s linear",
    willChange: "filter, opacity",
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
      {/* Section 1 — card 1 centered at scrollTop=0 */}
      <div className="h-screen flex items-center justify-center px-4">
        <div style={card1Style} className="w-full max-w-sm">
          <Card>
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
                style={{ pointerEvents: scrollProgress > 0.5 ? "none" : "auto" }}
              >
                WTF are you talking about?
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Section 2 — pulled up by PEEK_PX so card 2 peeks at the bottom */}
      <div
        className="flex items-start justify-center px-4"
        style={{ marginTop: -PEEK_PX, minHeight: "100vh" }}
      >
        <div ref={card2Ref} className="w-full max-w-sm">
          <div style={card2Style}>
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
