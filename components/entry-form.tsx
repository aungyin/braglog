"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useSession } from "@/components/session-provider";
import { Loader2, Sparkles, Save, RefreshCw } from "lucide-react";

interface AIResult {
  moodTag: string;
  summary: string;
  suggestions: string[];
}

export function EntryForm() {
  const sessionId = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [aiResult, setAiResult] = useState<AIResult | null>(null);
  const [streamedText, setStreamedText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    eventName: "",
    targetAudience: "",
    impact: "",
    eventDetails: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAiResult(null);
    setStreamedText("");
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to analyze entry");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          accumulatedText += chunk;
          setStreamedText(accumulatedText);
        }
      }

      // Parse the final result
      try {
        const result = JSON.parse(accumulatedText);
        setAiResult(result);
      } catch {
        setError("Failed to parse AI response. Please try again.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!aiResult) return;
    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          sessionId,
          moodTag: aiResult.moodTag,
          summary: aiResult.summary,
          suggestions: aiResult.suggestions,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save entry");
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save entry");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    setAiResult(null);
    setStreamedText("");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <form onSubmit={handleAnalyze} className="space-y-4">
        <fieldset className="space-y-4">
          <legend className="sr-only">Journal Entry Details</legend>
          <div className="space-y-2">
            <Label htmlFor="date">Date <span aria-label="required">*</span></Label>
            <Input
              id="date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              required
              aria-required="true"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="eventName">Event Name <span aria-label="required">*</span></Label>
            <Input
              id="eventName"
              name="eventName"
              placeholder="e.g., Optimized build pipeline"
              value={formData.eventName}
              onChange={handleChange}
              maxLength={100}
              required
              aria-required="true"
              aria-describedby="eventName-help"
            />
            <p id="eventName-help" className="text-xs text-muted-foreground">Brief title of your accomplishment (max 100 characters)</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="targetAudience">Target Audience <span aria-label="required">*</span></Label>
            <Input
              id="targetAudience"
              name="targetAudience"
              placeholder="e.g., Development team, End users"
              value={formData.targetAudience}
              onChange={handleChange}
              maxLength={100}
              required
              aria-required="true"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="impact">Impact <span aria-label="required">*</span></Label>
            <Input
              id="impact"
              name="impact"
              placeholder="e.g., Reduced build time by 40%"
              value={formData.impact}
              onChange={handleChange}
              maxLength={500}
              required
              aria-required="true"
              aria-describedby="impact-help"
            />
            <p id="impact-help" className="text-xs text-muted-foreground">Quantifiable results are best (max 500 characters)</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="eventDetails">Event Details <span aria-label="required">*</span></Label>
            <Textarea
              id="eventDetails"
              name="eventDetails"
              placeholder="Describe what you did and how..."
              value={formData.eventDetails}
              onChange={handleChange}
              rows={6}
              maxLength={2000}
              required
              aria-required="true"
              aria-describedby="details-help"
            />
            <p id="details-help" className="text-xs text-muted-foreground">Freeform description of your work (max 2000 characters)</p>
          </div>
        </fieldset>

        <Button
          type="submit"
          disabled={isLoading || isSaving}
          className="w-full"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Analyze with AI
            </>
          )}
        </Button>
      </form>

      {error && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-lg flex items-center justify-between">
          <p>{error}</p>
          <Button variant="outline" size="sm" onClick={handleRetry}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </div>
      )}

      {(isLoading || streamedText) && !aiResult && (
        <Card aria-live="polite" aria-atomic="true">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
              AI Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && !streamedText && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Waiting for AI analysis...</span>
              </div>
            )}
            {streamedText && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Analyzing your entry...</p>
                <div className="bg-muted p-4 rounded-md">
                  <p className="text-sm whitespace-pre-wrap">{streamedText}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {aiResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Mood:</span>
              <Badge variant="secondary">{aiResult.moodTag}</Badge>
            </div>

            <Separator />

            <div>
              <h4 className="text-sm font-medium mb-1">Summary</h4>
              <p className="text-sm text-muted-foreground">{aiResult.summary}</p>
            </div>

            <Separator />

            <div>
              <h4 className="text-sm font-medium mb-2">Improvement Suggestions</h4>
              <ul className="space-y-2">
                {aiResult.suggestions.map((suggestion, index) => (
                  <li key={index} className="text-sm text-muted-foreground flex gap-2">
                    <span className="text-primary font-medium">{index + 1}.</span>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>

            <Separator />

            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full"
              size="lg"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Entry
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
