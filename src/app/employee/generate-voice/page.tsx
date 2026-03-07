"use client";

import { useState, useEffect, type FormEvent, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { Mic2, Download, Loader2, VolumeX, Send, Play, Pause, Volume2, Volume1, VolumeX as Mute } from 'lucide-react';
import type { VoiceModel } from '@/lib/types';
import { AudioPlayer } from '@/components/ui/audio-player';
import { Slider } from '@/components/ui/slider';

// Helper components for Tooltip (if not globally available or for specific styling)
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function GenerateVoicePage() {
  const { toast } = useToast();
  const [textToGenerate, setTextToGenerate] = useState('');
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('');
  const [voiceModels, setVoiceModels] = useState<VoiceModel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingModels, setIsLoadingModels] = useState(true);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const [generatedAudioId, setGeneratedAudioId] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState<string>('generated_voice.mp3');
  const [audioFilename, setAudioFilename] = useState<string | null>(null);
  
  // Audio player state
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isSendingToTelegram, setIsSendingToTelegram] = useState(false);

  // Fetch voice models from the API
  const fetchVoiceModels = async () => {
    try {
      setIsLoadingModels(true);
      const response = await fetch('/api/voice-models');
      const data = await response.json();
      
      if (data.success) {
        setVoiceModels(data.models);
        // Set default voice if available
        if (data.models.length > 0) {
          setSelectedVoiceId(data.models[0].elevenLabsVoiceId);
        }
      } else {
        toast({ title: "Error", description: data.error || "Failed to fetch voice models", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to load voice models", variant: "destructive" });
    } finally {
      setIsLoadingModels(false);
    }
  };

  useEffect(() => {
    fetchVoiceModels();
  }, []);

  // Audio player event handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleDurationChange = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [generatedAudioUrl]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleVolumeChange = (newVolume: number[]) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const volumeValue = newVolume[0];
    setVolume(volumeValue);
    audio.volume = volumeValue;
    
    if (volumeValue === 0) {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    
    if (isMuted) {
      audio.volume = volume || 0.5;
      setIsMuted(false);
    } else {
      audio.volume = 0;
      setIsMuted(true);
    }
  };

  const handleSliderChange = (newTime: number[]) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.currentTime = newTime[0];
    setCurrentTime(newTime[0]);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleGenerate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!textToGenerate || !selectedVoiceId) {
      toast({ title: "Error", description: "Please enter text and select a voice model.", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    setGeneratedAudioUrl(null);
    setAudioFilename(null);

    try {
      // Get the session token from localStorage
      const sessionToken = localStorage.getItem('echoGoSessionToken');
      
      // Call our API endpoint to generate the audio
      const response = await fetch('/api/generate-voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: textToGenerate,
          voiceId: selectedVoiceId,
          modelId: "eleven_multilingual_v2", // Default model
          sessionToken // Include the session token in the request
        }),
      });

      const data = await response.json();

      if (data.success && data.audioUrl) {
        setGeneratedAudioUrl(data.audioUrl);
        setGeneratedAudioId(data.metadata.id);
        setAudioFilename(data.audioFilename);
        
        // Create a nice filename based on the text (truncated if too long)
        const cleanText = textToGenerate.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_');
        setDownloadFilename(`${cleanText}_${data.audioFilename}`);
        toast({ title: "Voice Generated!", description: "Your audio is ready for preview and download." });
      } else {
        toast({ 
          title: "Generation Failed", 
          description: data.error || "Could not generate audio. Please try again.", 
          variant: "destructive" 
        });
      }
    } catch (error) {
      console.error("Error generating voice:", error);
      toast({ 
        title: "Generation Failed", 
        description: "An error occurred while generating the audio.", 
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSendToTelegram = async () => {
    if (!audioFilename) return;
    
    setIsSendingToTelegram(true);
    
    try {
      // Get the token from localStorage
      const token = localStorage.getItem('echoGoSessionToken');
      if (!token) {
        toast({ 
          title: "Authentication Error", 
          description: "You need to be logged in to use this feature.", 
          variant: "destructive" 
        });
        return;
      }

      const response = await fetch('/api/telegram/send-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          audioFilename,
          text: textToGenerate,
          token // Send the token instead of a hardcoded telegramId
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast({ 
          title: "Sent to Telegram", 
          description: "Audio has been sent to your Telegram account."
        });
      } else {
        toast({ 
          title: "Sending Failed", 
          description: data.error || "Failed to send to Telegram.", 
          variant: "destructive" 
        });
      }
    } catch (error) {
      console.error("Error sending to Telegram:", error);
      toast({ 
        title: "Sending Failed", 
        description: "An error occurred while sending to Telegram.", 
        variant: "destructive" 
      });
    } finally {
      setIsSendingToTelegram(false);
    }
  };

  // Get the selected voice model
  const selectedModel = voiceModels.find(model => model.elevenLabsVoiceId === selectedVoiceId);

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold text-foreground">Generate Voice</h1>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-xl flex items-center">
            <Mic2 className="mr-2 h-6 w-6 text-primary" />
            Voice Generation Tool
          </CardTitle>
          <CardDescription className="font-body">
            Enter your text, select a voice model, and generate high-quality audio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <Label htmlFor="textToGenerate" className="font-body text-lg">Text to Generate</Label>
              <Textarea
                id="textToGenerate"
                value={textToGenerate}
                onChange={(e) => setTextToGenerate(e.target.value)}
                placeholder="Enter the text you want to convert to speech..."
                rows={5}
                required
                className="font-body mt-1"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="voiceModel" className="font-body text-lg">Voice Model</Label>
              <Select 
                value={selectedVoiceId} 
                onValueChange={setSelectedVoiceId} 
                disabled={isLoadingModels || voiceModels.length === 0}
              >
                <SelectTrigger id="voiceModel" className="font-body">
                  <SelectValue placeholder={isLoadingModels ? "Loading voice models..." : "Select a voice model"} />
                </SelectTrigger>
                <SelectContent>
                  {voiceModels.length > 0 ? voiceModels.map(model => (
                    <SelectItem key={model.id} value={model.elevenLabsVoiceId} className="font-body">
                      {model.modelName}
                    </SelectItem>
                  )) : (
                    <SelectItem value="disabled" disabled className="font-body">No models available</SelectItem>
                  )}
                </SelectContent>
              </Select>

              {/* Display the sample audio player if a model is selected and has a sample */}
              {selectedModel && selectedModel.audioSampleFileName ? (
                <div className="mt-2 p-3 border rounded-md bg-muted/20">
                  <div className="text-sm font-medium mb-2 text-muted-foreground">Sample Audio:</div>

                  <AudioPlayer src={`/api/audio/${selectedModel.audioSampleFileName}`} />
                </div>
              ) : selectedModel ? (
                <div className="mt-2 p-3 border rounded-md bg-muted/20 flex items-center text-sm text-muted-foreground">
                  <VolumeX className="h-4 w-4 mr-2" />
                  No sample available for this voice model
                </div>
              ) : null}
            </div>

            <Button type="submit" disabled={isLoading || isLoadingModels || voiceModels.length === 0} className="w-full font-body text-lg py-3">
              {isLoading ? (
                <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Generating...</>
              ) : (
                <><Mic2 className="mr-2 h-5 w-5" /> Generate Voice</>
              )}
            </Button>
          </form>

          {generatedAudioUrl && (
            <div className="mt-8 p-6 border rounded-lg bg-gradient-to-br from-muted/30 to-muted/10 shadow-md">
              <h3 className="font-headline text-lg mb-4 text-foreground flex items-center">
                <Volume2 className="mr-2 h-5 w-5 text-primary" />
                Generated Audio:
              </h3>
              
              {/* Hidden native audio element for controls */}
              <audio ref={audioRef} src={`/api/audio/${audioFilename}`} className="hidden">
                Your browser does not support the audio element.
              </audio>
              
              {/* Custom audio player */}
              <div className="bg-slate-800/40 backdrop-blur-sm rounded-lg p-4 text-white">
                <div className="flex items-center justify-between mb-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={togglePlayPause}
                    className="hover:bg-white/10 text-white"
                  >
                    {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                  </Button>
                  
                  <div className="flex-1 mx-4">
                    <Slider 
                      value={[currentTime]} 
                      max={duration || 100}
                      step={0.1}
                      onValueChange={handleSliderChange}
                      className="cursor-pointer"
                    />
                    <div className="flex justify-between text-xs mt-1 text-gray-300">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatTime(duration || 0)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={toggleMute}
                      className="hover:bg-white/10 text-white"
                    >
                      {isMuted ? (
                        <Mute className="h-5 w-5" />
                      ) : volume > 0.5 ? (
                        <Volume2 className="h-5 w-5" />
                      ) : (
                        <Volume1 className="h-5 w-5" />
                      )}
                    </Button>
                    <div className="w-20">
                      <Slider 
                        value={[isMuted ? 0 : volume]} 
                        max={1}
                        step={0.01}
                        onValueChange={handleVolumeChange}
                        className="cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="text-sm italic text-gray-300 mt-2 line-clamp-2">
                  "{textToGenerate}"
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3 mt-5 justify-start">
                <Button asChild variant="outline" className="font-body">
                  <a href={`/api/audio/${audioFilename}`} download={downloadFilename}>
                    <Download className="mr-2 h-4 w-4" /> Download
                  </a>
                </Button>
                
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="outline" 
                        className="font-body bg-sky-500/10 hover:bg-sky-500/20 border-sky-500/30 text-sky-700"
                        onClick={handleSendToTelegram}
                        disabled={isSendingToTelegram}
                      >
                        {isSendingToTelegram ? (
                          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
                        ) : (
                          <><Send className="mr-2 h-4 w-4" /> Send to Telegram</>
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Send this audio to your Telegram account
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
