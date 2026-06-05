import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { entries } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, Users, Target, FileText } from "lucide-react";

interface EntryPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EntryPage({ params }: EntryPageProps) {
  const { id } = await params;
  const entryId = parseInt(id);

  if (isNaN(entryId)) {
    notFound();
  }

  const [entry] = await db
    .select()
    .from(entries)
    .where(eq(entries.id, entryId))
    .limit(1);

  if (!entry) {
    notFound();
  }

  const suggestions = entry.suggestions as string[];

  return (
    <main id="main-content" className="container mx-auto px-4 py-8 max-w-2xl" role="main">
      <div className="space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">{entry.eventName}</CardTitle>
              <Badge variant="secondary" className="text-sm">
                {entry.moodTag}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Date:</span>
                <span>{new Date(entry.date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Audience:</span>
                <span>{entry.targetAudience}</span>
              </div>
            </div>

            <Separator />

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-sm font-medium">Impact</h3>
              </div>
              <p className="text-sm text-muted-foreground">{entry.impact}</p>
            </div>

            <Separator />

            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-sm font-medium">Details</h3>
              </div>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {entry.eventDetails}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-lg">AI Analysis</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-sm font-medium mb-1">Summary</h3>
              <p className="text-sm text-muted-foreground">{entry.summary}</p>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-medium mb-2">Improvement Suggestions</h3>
              <ul className="space-y-2">
                {suggestions.map((suggestion, index) => (
                  <li
                    key={index}
                    className="text-sm text-muted-foreground flex gap-2"
                  >
                    <span className="text-primary font-medium">{index + 1}.</span>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
