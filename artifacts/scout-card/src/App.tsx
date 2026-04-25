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
const MAX_BLUR = 4;

function ScoutApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const card3Ref = useRef<HTMLDivElement>(null);

  // Peek = half the card's own height, measured after first render
  const [peek2, setPeek2] = useState(0);
  const [peek3, setPeek3] = useState(0);

  // Reveal scroll targets (computed after peek offsets are applied)
  const reveal1Ref = useRef(0);
  const reveal2Ref = useRef(0);

  const [scrollProgress, setScrollProgress] = useState(0);

  // Single measurement pass — compute peek offsets and reveal targets analytically
  useLayoutEffect(() => {
    const container = containerRef.current;
    const c2 = card2Ref.current;
    const c3 = card3Ref.current;
    if (!container || !c2 || !c3) return;

    const vh = container.clientHeight;
    const card2H = c2.offsetHeight;
    const card3H = c3.offsetHeight;

    // peek2 = card2H/2  →  50% of card 2 peeks when card 1 is active
    setPeek2(card2H / 2);

    // peek3 accounts for section 2's accumulated offset:
    //   peek3 = vh/2 - card2H/2 + card3H/2
    // This guarantees exactly 50% of card 3 is visible when card 2 is active
    setPeek3(vh / 2 - card2H / 2 + card3H / 2);

    // Reveal targets follow analytically from the peek formulas:
    //   reveal1 = vh/2,  reveal2 = vh
    reveal1Ref.current = vh / 2;
    reveal2Ref.current = vh;
  }, []);

  // Scroll listener — progress 0→1→2 across all three cards
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const r1 = reveal1Ref.current;
      const r2 = reveal2Ref.current;
      const st = container.scrollTop;

      let progress = 0;
      if (r1 > 0 && st <= r1) {
        progress = st / r1;
      } else if (r1 > 0 && r2 > r1) {
        progress = 1 + (st - r1) / (r2 - r1);
      }
      setScrollProgress(Math.min(Math.max(progress, 0), 2));
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const blur1 = Math.min(scrollProgress, 1) * MAX_BLUR;
  const blur2 = Math.abs(scrollProgress - 1) * MAX_BLUR;
  const blur3 = Math.max(0, 2 - scrollProgress) * MAX_BLUR;

  const cardStyle = (blur: number) => ({
    filter: `blur(${blur}px)`,
    transition: "filter 0.05s linear",
    willChange: "filter",
  });

  const scrollTo = (target: number) =>
    containerRef.current?.scrollTo({ top: target, behavior: "smooth" });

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
      {/* ── Card 1 ── centered at scrollTop=0 */}
      <div className="h-screen flex items-center justify-center px-4">
        <div style={cardStyle(blur1)} className="w-full max-w-sm">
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
                onClick={() => scrollTo(reveal1Ref.current)}
                style={{ pointerEvents: scrollProgress > 0.5 ? "none" : "auto" }}
              >
                WTF are you talking about?
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Card 2 ── 50% visible when card 1 is active */}
      <div
        className="flex items-start justify-center px-4"
        style={{ marginTop: -peek2, minHeight: "100vh" }}
      >
        <div ref={card2Ref} className="w-full max-w-sm">
          <div style={cardStyle(blur2)}>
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
                  onClick={() => scrollTo(reveal2Ref.current)}
                  style={{
                    pointerEvents:
                      scrollProgress < 0.5 || scrollProgress > 1.5
                        ? "none"
                        : "auto",
                  }}
                >
                  Okay! Let's start!
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* ── Card 3 ── 50% visible when card 2 is active */}
      <div
        className="flex items-start justify-center px-4"
        style={{ marginTop: -peek3, minHeight: "100vh" }}
      >
        <div ref={card3Ref} className="w-full max-w-sm">
          <div style={cardStyle(blur3)}>
            <Card>
              <CardHeader>
                <CardTitle className="text-3xl font-bold leading-tight">
                  Drop your resume.
                </CardTitle>
                <CardDescription className="text-base mt-2">
                  No sign-ups. Just drop your resume and I'll get to work.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                <img
                  src="/resume-drop.png"
                  alt="Drop your resume"
                  className="w-40 h-40 object-contain"
                />
                <Button variant="outline" size="lg" className="w-full rounded-2xl">
                  Upload resume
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
