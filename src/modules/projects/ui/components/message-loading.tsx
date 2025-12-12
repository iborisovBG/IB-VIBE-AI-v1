/**
 * @author Ivaylo Borisov
 * @email ivaylo@borisov.eu
 * @facebook https://www.facebook.com/einsteineee/
 * @instagram https://www.instagram.com/iborisov93/
 */

import Image from "next/image";
import { useMemo, useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { formatDistanceToNow } from "date-fns";

interface ProgressData {
  message: string;
  filesCount?: number;
  files?: string[];
  timestamp?: string;
}

interface Props {
  progressMessages?: Array<{ content: string; createdAt: Date }>;
  startTime?: Date;
}

export const MessageLoading = ({ progressMessages = [], startTime }: Props) => {
  // Parse progress messages and extract data
  const parsedProgress = useMemo(() => {
    return progressMessages.map(msg => {
      try {
        const parsed = JSON.parse(msg.content) as ProgressData;
        return {
          ...parsed,
          createdAt: msg.createdAt,
        };
      } catch {
        // Fallback for old format (plain text)
        return {
          message: msg.content,
          createdAt: msg.createdAt,
        };
      }
    });
  }, [progressMessages]);

  // Debug: Log progress messages
  useEffect(() => {
    console.log("📊 Progress messages count:", progressMessages.length);
    if (progressMessages.length > 0) {
      console.log("📊 Progress messages received:", progressMessages.length);
      console.log("📊 Latest progress:", progressMessages[progressMessages.length - 1]);
    } else {
      console.log("⚠️ No progress messages received. Check if PROGRESS type is added to database.");
    }
  }, [progressMessages]);

  // Get the latest progress message
  const latestProgress = useMemo(() => {
    if (parsedProgress.length === 0) return null;
    return parsedProgress[parsedProgress.length - 1];
  }, [parsedProgress]);

  // Calculate total files created across all progress messages
  const totalFiles = useMemo(() => {
    return parsedProgress.reduce((acc, msg) => {
      return Math.max(acc, msg.filesCount || 0);
    }, 0);
  }, [parsedProgress]);

  // Get all unique files created
  const allFiles = useMemo(() => {
    const filesSet = new Set<string>();
    parsedProgress.forEach(msg => {
      msg.files?.forEach(file => filesSet.add(file));
    });
    return Array.from(filesSet);
  }, [parsedProgress]);

  // Calculate progress based on number of messages and files
  const progress = useMemo(() => {
    if (parsedProgress.length === 0) {
      // If no progress messages but we have start time, show time-based progress
      if (startTime) {
        const elapsed = Date.now() - startTime.getTime();
        const seconds = elapsed / 1000;
        // Show progress based on time (max 30% for time-based)
        return Math.min(10 + (seconds / 2), 30);
      }
      return 10;
    }
    // Base progress from messages
    const messageProgress = Math.min(10 + (parsedProgress.length * 5), 70);
    // Additional progress from files (up to 25%)
    const fileProgress = Math.min((totalFiles * 2), 25);
    return Math.min(messageProgress + fileProgress, 95);
  }, [parsedProgress.length, totalFiles, startTime]);

  // Calculate elapsed time (updates every second)
  const [elapsedTime, setElapsedTime] = useState<string | null>(null);
  
  useEffect(() => {
    if (!startTime) {
      setElapsedTime(null);
      return;
    }

    const updateElapsedTime = () => {
      setElapsedTime(formatDistanceToNow(startTime, { addSuffix: false }));
    };

    updateElapsedTime(); // Initial update
    const interval = setInterval(updateElapsedTime, 1000); // Update every second

    return () => clearInterval(interval);
  }, [startTime]);

  // Dynamic status messages based on elapsed time
  const statusMessages = useMemo(() => {
    if (!startTime) return "Initializing...";
    
    const elapsed = Date.now() - startTime.getTime();
    const seconds = elapsed / 1000;

    if (seconds < 5) return "Setting up the development environment...";
    if (seconds < 15) return "Creating sandbox environment...";
    if (seconds < 30) return "Analyzing your request...";
    if (seconds < 60) return "Generating code with AI...";
    if (seconds < 90) return "Building components...";
    return "Finalizing your application...";
  }, [startTime]);

  return (
    <div className="flex flex-col group px-2 pb-4">
      <div className="flex items-center gap-2 pl-2 mb-2">
        <Image
          src="/logo.svg"
          alt="IB Vibe AI"
          width={18}
          height={18}
          className="shrink-0"
        />
        <span className="text-sm font-medium">IB Vibe AI</span>
        {elapsedTime && (
          <span className="text-xs text-muted-foreground">
            {elapsedTime}
          </span>
        )}
      </div>
      <div className="pl-8.5 flex flex-col gap-y-4">
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">
                {latestProgress 
                  ? (latestProgress.message || "Working...")
                  : statusMessages}
              </span>
              <span className="text-muted-foreground">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
          
          {latestProgress && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {latestProgress.message}
              </p>
              
              {/* Completed tasks list */}
              {allFiles.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-muted-foreground">
                    Completed ({totalFiles} files):
                  </div>
                  <div className="text-xs text-muted-foreground/70 space-y-1 max-h-32 overflow-y-auto">
                    {allFiles.slice(-8).map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-green-600 dark:text-green-400">✓</span>
                        <span className="truncate">{file}</span>
                      </div>
                    ))}
                    {allFiles.length > 8 && (
                      <div className="text-muted-foreground/50">
                        +{allFiles.length - 8} more files
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          
          {!latestProgress && (
            <p className="text-sm text-muted-foreground animate-pulse">
              {statusMessages}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
