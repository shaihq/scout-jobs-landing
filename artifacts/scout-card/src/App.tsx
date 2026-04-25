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
const MAX_BLUR = 4;

function ScoutApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const card3Ref = useRef<HTMLDivElement>(null);

  // Two reveal targets: card2 center, card3 center
  const reveal1Ref = useRef(0);
  const reveal2Ref = useRef(0);

  // Unified progress 0→1 (card1→card2) then 1→2 (card2→card3)
  const [scrollProgress, setScrollProgress] = useState(0);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const card2 = card2Ref.current;
    const card3 = card3Ref.current;
    if (!container || !card2 || !card3) return;

    const vh = container.clientHeight;

    reveal1Ref.current =
      card2.offsetTop + card2.offsetHeight / 2 - vh / 2;
    reveal2Ref.current =
      card3.offsetTop + card3.offsetHeight / 2 - vh / 2;
  }, []);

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

  // blur helpers — active card = 0px, neighbouring cards = MAX_BLUR
  const blur1 = Math.min(scrollProgress, 1) * MAX_BLUR;
  const blur2 = Math.abs(scrollProgress - 1) * MAX_BLUR;
  const blur3 = Math.max(0, 2 - scrollProgress) * MAX_BLUR;

  const cardStyle = (blur: number) => ({
    filter: `blur(${blur}px)`,
    transition: "filter 0.05s linear",
    willChange: "filter",
  });

  const scrollTo = (target: number) => {
    containerRef.current?.scrollTo({ top: target, behavior: "smooth" });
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

      {/* ── Card 2 ── peeks PEEK_PX from bottom at scrollTop=0 */}
      <div
        className="flex items-start justify-center px-4"
        style={{ marginTop: -PEEK_PX, minHeight: "100vh" }}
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

      {/* ── Card 3 ── peeks PEEK_PX from bottom when card 2 is active */}
      <div
        className="flex items-start justify-center px-4"
        style={{ marginTop: -PEEK_PX, minHeight: "100vh" }}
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
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full rounded-2xl"
                >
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
