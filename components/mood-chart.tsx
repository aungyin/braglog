"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSession } from "@/components/session-provider";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface Entry {
  id: number;
  date: string;
  moodTag: string;
}

const MOOD_COLORS: Record<string, string> = {
  anxious: "#ef4444",
  calm: "#3b82f6",
  excited: "#f59e0b",
  productive: "#10b981",
  frustrated: "#f97316",
  proud: "#8b5cf6",
  overwhelmed: "#6366f1",
  satisfied: "#14b8a6",
  neutral: "#6b7280",
};

export function MoodChart() {
  const sessionId = useSession();
  const [data, setData] = useState<{ mood: string; count: number; fill: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchEntries() {
      try {
        const response = await fetch(`/api/entries?sessionId=${sessionId}`);
        if (!response.ok) {
          throw new Error("Failed to fetch entries");
        }
        const entries: Entry[] = await response.json();
        
        // Get last 7 entries
        const lastSeven = entries.slice(0, 7);
        
        // Count mood distribution
        const moodCounts: Record<string, number> = {};
        lastSeven.forEach((entry) => {
          moodCounts[entry.moodTag] = (moodCounts[entry.moodTag] || 0) + 1;
        });

        const chartData = Object.entries(moodCounts).map(([mood, count]) => ({
          mood,
          count,
          fill: MOOD_COLORS[mood] || MOOD_COLORS.neutral,
        }));

        setData(chartData);
      } catch (error) {
        console.error("Error fetching mood data:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchEntries();
  }, [sessionId]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Mood Distribution (Last 7 Entries)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center">
            <div className="animate-pulse bg-muted h-full w-full rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Mood Distribution (Last 7 Entries)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Not enough data yet. Create some entries to see your mood trends!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mood Distribution (Last 7 Entries)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="mood"
                tick={{ fontSize: 12 }}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis
                tick={{ fontSize: 12 }}
                stroke="hsl(var(--muted-foreground))"
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
