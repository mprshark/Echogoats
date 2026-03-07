'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, CalendarDays, Clock, History as HistoryIcon, PlayCircle, PauseCircle, Send, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getSessionToken } from "@/lib/auth";
import { toast } from "@/hooks/use-toast";

interface Generation {
  id: string;
  text: string;
  voiceId: string;
  modelId: string;
  audioFilename: string;
  status: 'processing' | 'completed' | 'failed';
  date: string;
  time: string;
  modelName: string;
}

export default function GenerationHistoryPage() {
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const fetchGenerations = async () => {
      try {
        const token = getSessionToken();
        if (!token) {
          throw new Error('No session token found');
        }

        const response = await fetch('/api/voice-generations', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch generations');
        }
        const data = await response.json();
        setGenerations(data.generations);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchGenerations();
  }, []);

  const handlePlayPause = (generation: Generation) => {
    if (playingId === generation.id) {
      // Pause current audio
      if (audioRef.current) {
        audioRef.current.pause();
        setPlayingId(null);
      }
    } else {
      // Play new audio
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      // Use the correct API endpoint for audio files
      const audio = new Audio(`/api/audio/${generation.audioFilename}`);
      
      // Add error handling
      audio.onerror = (e) => {
        console.error('Audio playback error:', e);
        setPlayingId(null);
        toast({
          title: "Error",
          description: "Could not play audio file. The file may not exist.",
          variant: "destructive",
        });
      };
      
      audio.onended = () => setPlayingId(null);
      
      // Check browser support
      if (audio.canPlayType('audio/mpeg') === '') {
        toast({
          title: "Error",
          description: "Your browser doesn't support MP3 playback.",
          variant: "destructive",
        });
        return;
      }
      
      audio.play().catch(err => {
        console.error('Error playing audio:', err);
        toast({
          title: "Error",
          description: "Could not play audio file. " + (err.message || ''),
          variant: "destructive",
        });
        setPlayingId(null);
      });
      
      audioRef.current = audio;
      setPlayingId(generation.id);
    }
  };

  const handleSendToTelegram = async (generation: Generation) => {
    try {
      // Show loading toast
      toast({
        title: "Sending to Telegram",
        description: "Please wait...",
      });
      
      const token = getSessionToken();
      const response = await fetch('/api/telegram/send-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          audioId: generation.id,
          audioFilename: generation.audioFilename,
          caption: generation.text.substring(0, 200) // Limit caption length
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to send to Telegram');
      }
      
      toast({
        title: "Success!",
        description: "Audio sent to Telegram successfully",
        variant: "default",
      });
    } catch (err) {
      console.error('Error sending to Telegram:', err);
      toast({
        title: "Error",
        description: "Failed to send to Telegram",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold text-foreground">Generation History</h1>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-xl">Your Voice Generations</CardTitle>
          <CardDescription className="font-body">
            Review, preview, and download your previously generated audio files.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="text-center text-red-500 p-4">
              <p>{error}</p>
              <Button 
                variant="outline" 
                onClick={() => window.location.reload()} 
                className="mt-2"
              >
                Try Again
              </Button>
            </div>
          ) : isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>
          ) : generations.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-body"><FileText className="inline h-4 w-4 mr-1"/>Text</TableHead>
                  <TableHead className="font-body"><CalendarDays className="inline h-4 w-4 mr-1"/>Date</TableHead>
                  <TableHead className="font-body"><Mic className="inline h-4 w-4 mr-1"/>Voice Model</TableHead>
                  <TableHead className="font-body">Status</TableHead>
                  <TableHead className="font-body text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {generations.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium font-body truncate max-w-xs">
                      {item.text}
                    </TableCell>
                    <TableCell className="font-body text-sm text-muted-foreground">
                      {item.date}
                    </TableCell>
                    <TableCell className="font-body">
                      {item.modelName || 'Unknown Model'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        item.status === "completed" ? "default" :
                        item.status === "processing" ? "outline" : "destructive"
                      }
                      className={
                        item.status === "completed" ? "bg-green-500/20 text-green-700 border-green-500/30" :
                        item.status === "processing" ? "bg-yellow-500/20 text-yellow-700 border-yellow-500/30 animate-pulse" : ""
                      }
                      >
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {item.status === "completed" && item.audioFilename && (
                          <>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 font-body"
                              onClick={() => handlePlayPause(item)}
                              title={playingId === item.id ? "Pause" : "Play"}
                            >
                              {playingId === item.id ? (
                                <PauseCircle className="h-4 w-4" />
                              ) : (
                                <PlayCircle className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 font-body"
                              onClick={() => handleSendToTelegram(item)}
                              title="Send to Telegram"
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" asChild className="font-body">
                              <a 
                                href={`/api/audio/${item.audioFilename}`} 
                                download={`${item.text.substring(0,20).replace(/\s+/g, '_')}.mp3`}
                                title="Download"
                              >
                                <Download className="h-4 w-4" />
                              </a>
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="mt-6 border border-dashed border-border rounded-lg p-8 text-center">
              <HistoryIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-headline text-lg text-muted-foreground">No Generation History</h3>
              <p className="font-body text-sm text-muted-foreground">You haven't generated any voices yet.</p>
              <Button asChild className="mt-4 font-body">
                <Link href="/employee/generate-voice">Generate Your First Voice</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
