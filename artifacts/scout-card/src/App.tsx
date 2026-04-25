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
const MAX_BLUR = 2;

function ScoutApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const revealScrollTopRef = useRef(0);
  const [revealed, setRevealed] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [card2Active, setCard2Active] = useState(false);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const card2 = card2Ref.current;
    if (!container || !card2) return;

    const viewportH = container.clientHeight;
    revealScrollTopRef.current =
      card2.offsetTop + card2.offsetHeight / 2 - viewportH / 2;
  }, []);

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

  // Trigger card 2 bounce once it's fully in view
  useEffect(() => {
    if (!card2Active && scrollProgress >= 0.97) {
      setCard2Active(true);
    }
  }, [scrollProgress, card2Active]);

  const handleReveal = () => {
    const container = containerRef.current;
    if (!container || revealed) return;
    setRevealed(true);
    container.scrollTo({ top: revealScrollTopRef.current, behavior: "smooth" });
  };

  const card1BlurStyle = {
    filter: `blur(${scrollProgress * MAX_BLUR}px)`,
    transition: "filter 0.05s linear",
    willChange: "filter",
  };

  const card2BlurStyle = {
    filter: `blur(${(1 - scrollProgress) * MAX_BLUR}px)`,
    transition: "filter 0.05s linear",
    willChange: "filter",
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
      {/* Section 1 — card 1 centered at scrollTop=0, bounces in on mount */}
      <div className="h-screen flex items-center justify-center px-4">
        <div style={card1BlurStyle} className="w-full max-w-sm">
          {/* key forces remount → re-triggers animation each time card1 is "active" */}
          <div key="card1" className="card-bounce">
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
                  style={{
                    pointerEvents: scrollProgress > 0.5 ? "none" : "auto",
                  }}
                >
                  WTF are you talking about?
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Section 2 — pulled up so card 2 peeks, bounces in when it reaches center */}
      <div
        className="flex items-start justify-center px-4"
        style={{ marginTop: -PEEK_PX, minHeight: "100vh" }}
      >
        <div ref={card2Ref} className="w-full max-w-sm">
          <div style={card2BlurStyle}>
            {/* key swap triggers the bounce animation exactly once when card2 arrives */}
            <div key={card2Active ? "card2-active" : "card2-peek"} className={card2Active ? "card-bounce" : ""}>
              <Card>
                <CardHeader>
                  <CardDescription className="text-lg leading-relaxed">
                    For the next{" "}
                    <strong className="text-foreground font-bold">3 days</strong>
                    , I'll send you{" "}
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
