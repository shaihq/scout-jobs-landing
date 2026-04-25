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

function ScoutCard() {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center"
      style={{
        backgroundImage: "url('/bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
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
          <Button variant="outline" size="lg" className="w-full rounded-2xl">
            WTF are you talking about?
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ScoutCard />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
