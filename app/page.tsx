import { EntryForm } from "@/components/entry-form";
import { EntryList } from "@/components/entry-list";
import { MoodChart } from "@/components/mood-chart";
import { SessionProvider } from "@/components/session-provider";
import { Separator } from "@/components/ui/separator";

export default function Home() {
  return (
    <SessionProvider>
      <main id="main-content" className="container mx-auto px-4 py-8 max-w-4xl" role="main">
        <div className="space-y-8">
          <header className="text-center space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">braglog</h1>
            <p className="text-muted-foreground">
              Your AI-powered daily journal for tracking accomplishments
            </p>
          </header>

          <Separator />

          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-xl font-semibold">New Entry</h2>
              <p className="text-sm text-muted-foreground">
                Log your wins and get AI-powered insights
              </p>
            </div>
            <EntryForm />
          </div>

          <Separator />

          <div className="grid gap-6 md:grid-cols-2">
            <EntryList />
            <MoodChart />
          </div>
        </div>
      </main>
    </SessionProvider>
  );
}
