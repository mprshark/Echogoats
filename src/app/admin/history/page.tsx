"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollText, Play, Pause, User, Voicemail as VoiceModelIcon, FileText as FileTextIcon, CalendarDays, Info, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AudioGenerationData {
  id: string;
  employeeName: string;
  username: string;
  voiceModel: string;
  voiceId: string;
  modelId: string;
  textSnippet: string;
  date: string;
  time: string;
  status: string;
  audioUrl: string | null;
}

interface ActiveAudio {
  id: string;
  url: string;
  isPlaying: boolean;
}

export default function AdminHistoryPage() {
  const { toast } = useToast();
  const [activeAudio, setActiveAudio] = useState<ActiveAudio | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [audioGenerations, setAudioGenerations] = useState<AudioGenerationData[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const activeAudioStateRef = useRef(activeAudio);

  useEffect(() => {
    activeAudioStateRef.current = activeAudio;
  }, [activeAudio]);

  // Create the audio element only once on component mount
  useEffect(() => {
    audioPlayerRef.current = new Audio();
    const audioElement = audioPlayerRef.current;

    const handleAudioEnded = () => {
      setActiveAudio(prev => (prev ? { ...prev, isPlaying: false } : null));
    };

    const handleAudioPause = () => {
      setActiveAudio(prev => (prev ? { ...prev, isPlaying: false } : null));
    };

    const handleAudioPlay = () => {
      setActiveAudio(prev => (prev ? { ...prev, isPlaying: true } : null));
    };
    
    audioElement.addEventListener('ended', handleAudioEnded);
    audioElement.addEventListener('pause', handleAudioPause);
    audioElement.addEventListener('play', handleAudioPlay);

    return () => {
      audioElement.removeEventListener('ended', handleAudioEnded);
      audioElement.removeEventListener('pause', handleAudioPause);
      audioElement.removeEventListener('play', handleAudioPlay);
      if (!audioElement.paused) {
        audioElement.pause();
      }
    };
  }, []);

  // Function to load audio generations from the API
  const loadAudioGenerations = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      
      const response = await fetch('/api/audio-generations');
      
      if (!response.ok) {
        throw new Error(`Error fetching audio generations: ${response.status}`);
      }
      
      const data = await response.json();
      setAudioGenerations(data);
    } catch (error) {
      console.error('Error loading audio generations:', error);
      toast({
        title: "Error",
        description: "Failed to load voice generation history.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [toast]);

  // Load generations on component mount
  useEffect(() => {
    loadAudioGenerations();
    
    // Set up an interval to refresh the data every 30 seconds
    const refreshInterval = setInterval(() => {
      loadAudioGenerations(true);
    }, 30000);
    
    return () => clearInterval(refreshInterval);
  }, [loadAudioGenerations]);

  const handleRefreshClick = () => {
    loadAudioGenerations(true);
  };

  const handlePlayPauseClick = useCallback((itemId: string, audioUrl: string | null) => {
    if (!audioUrl) return;
    
    try {
      const audioElement = audioPlayerRef.current;
      if (!audioElement) return;

      if (activeAudio?.id === itemId) {
        // If this is the currently active audio
        if (activeAudio.isPlaying) {
          // If it's playing, pause it
          audioElement.pause();
        } else {
          // If it's paused, play it
          const playPromise = audioElement.play();
          if (playPromise !== undefined) {
            playPromise.catch(handleAudioError);
          }
        }
      } else {
        // If this is a new audio
        // First pause the current one if any
        if (audioElement && !audioElement.paused) {
          audioElement.pause();
        }

        // Update active audio state first
        setActiveAudio({ id: itemId, url: audioUrl, isPlaying: false });
        
        // Then set the new source and play
        audioElement.src = audioUrl;
        
        // Let the browser load the audio before playing
        audioElement.onloadeddata = () => {
          const playPromise = audioElement.play();
          if (playPromise !== undefined) {
            playPromise.catch(err => {
              handleAudioError(err);
              setActiveAudio(null);
            });
          }
        };
        
        audioElement.onerror = () => {
          handleAudioError(new Error("Failed to load audio file"));
          setActiveAudio(null);
        };
        
        // Start loading the audio
        audioElement.load();
      }
    } catch (error) {
      handleAudioError(error);
      setActiveAudio(null);
    }
  }, [activeAudio]);

  const handleAudioError = useCallback((error: any) => {
    console.error("Error playing audio:", error);
    toast({
      title: "Audio Playback Error",
      description: "Could not play the selected audio file.",
      variant: "destructive",
    });
  }, [toast]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold text-foreground">Admin History</h1>
      </div>
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-headline text-xl flex items-center">
              <ScrollText className="mr-2 h-6 w-6 text-primary" />
              Voice Generation Log
            </CardTitle>
            <CardDescription className="font-body">
              Detailed log of voice generations by employees. Includes employee name, model used, creation time, and inline audio playback.
            </CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={handleRefreshClick} 
            disabled={isLoading || isRefreshing}
            title="Refresh generation log"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            <span className="sr-only">Refresh</span>
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : audioGenerations.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-body"><User className="inline h-4 w-4 mr-1"/>Employee / Username</TableHead>
                  <TableHead className="font-body"><VoiceModelIcon className="inline h-4 w-4 mr-1"/>Voice Model</TableHead>
                  <TableHead className="font-body"><FileTextIcon className="inline h-4 w-4 mr-1"/>Text Snippet</TableHead>
                  <TableHead className="font-body"><CalendarDays className="inline h-4 w-4 mr-1"/>Date & Time</TableHead>
                  <TableHead className="font-body">Status</TableHead>
                  <TableHead className="font-body text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {audioGenerations.map((item) => {
                  const isCurrentlyPlaying = activeAudio?.id === item.id && activeAudio.isPlaying;
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium font-body">
                        {item.employeeName}
                        <div className="text-xs text-muted-foreground">@{item.username}</div>
                      </TableCell>
                      <TableCell className="font-body">
                        {item.voiceModel}
                        {item.voiceModel.includes('Voice ID') && item.voiceId && (
                          <div className="text-xs text-muted-foreground truncate" title={`Voice ID: ${item.voiceId}`}>
                            {`ID: ${item.voiceId.substring(0, 12)}...`}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-body truncate max-w-xs" title={item.textSnippet}>{item.textSnippet}</TableCell>
                      <TableCell className="font-body text-sm text-muted-foreground">{item.date} - {item.time}</TableCell>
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
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {item.status === "completed" && item.audioUrl ? (
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="font-body"
                            onClick={() => handlePlayPauseClick(item.id, item.audioUrl)}
                            title={isCurrentlyPlaying ? "Pause audio" : "Play audio"}
                          >
                            {isCurrentlyPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                            <span className="sr-only">{isCurrentlyPlaying ? "Pause Audio" : "Play Audio"}</span>
                          </Button>
                        ) : (
                           <Button variant="outline" size="icon" disabled title="Audio not available">
                              <Play className="h-4 w-4" />
                              <span className="sr-only">Play Audio (Disabled)</span>
                            </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="mt-6 border border-dashed border-border rounded-lg p-8 text-center">
              <Info className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-headline text-lg text-muted-foreground">No Generation History Found</h3>
              <p className="font-body text-sm text-muted-foreground">No voice generations have been logged yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
