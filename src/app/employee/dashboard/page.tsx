'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Mic2, History as HistoryIcon, BarChart3, AlertTriangle, Calendar, ArrowUp, ArrowDown, Clock, Activity, FileAudio } from "lucide-react";
import { formatDistanceToNow, parseISO, format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { getSessionToken } from '@/lib/auth';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import { ContentLoader } from '@/components/ui/content-loader';

interface Generation {
  id: string;
  text: string;
  voiceId: string;
  modelId: string;
  status: string;
  createdAt: string;
  audioFilename: string;
  modelName: string;
}

interface QuotaInfo {
  used: number;
  total: number;
  percentage: number;
}

export default function EmployeeDashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [stats, setStats] = useState({
    totalGenerated: 0,
    completedGenerated: 0,
    processingGenerated: 0,
    failedGenerated: 0,
    generationsToday: 0,
    generationsThisMonth: 0,
    avgGenerationLength: 0
  });
  const [quota, setQuota] = useState<QuotaInfo>({
    used: 0,
    total: Infinity,
    percentage: 0
  });
  const [userName, setUserName] = useState('Employee');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const token = getSessionToken();
      
      if (!token) {
        throw new Error('No session token found');
      }

      // Fetch generations data
      const genResponse = await fetch('/api/voice-generations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!genResponse.ok) {
        throw new Error('Failed to fetch generations');
      }

      const genData = await genResponse.json();
      setGenerations(genData.generations);

      // Fetch user profile data
      const userResponse = await fetch('/api/user-info', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (userResponse.ok) {
        const userData = await userResponse.json();
        if (userData.name) {
          setUserName(userData.name);
        }
        
        // Set quota information if available
        if (userData.quota) {
          setQuota({
            used: userData.quota.used || 0,
            total: Infinity,
            percentage: 0
          });
        }
      }

      // Calculate statistics
      if (genData.generations && genData.generations.length > 0) {
        const gens = genData.generations as Generation[];
        
        const currentDate = new Date();
        const today = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
        const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

        // Count generations today
        const gensToday = gens.filter(gen => new Date(gen.createdAt) >= today).length;
        
        // Count generations this month
        const gensThisMonth = gens.filter(gen => new Date(gen.createdAt) >= firstDayOfMonth).length;
        
        // Count by status
        const completed = gens.filter(gen => gen.status === 'completed').length;
        const processing = gens.filter(gen => gen.status === 'processing').length;
        const failed = gens.filter(gen => gen.status === 'failed').length;
        
        // Calculate average text length
        const totalChars = gens.reduce((sum: number, gen: Generation) => sum + (gen.text ? gen.text.length : 0), 0);
        const avgLength = gens.length > 0 ? Math.round(totalChars / gens.length) : 0;

        setStats({
          totalGenerated: gens.length,
          completedGenerated: completed,
          processingGenerated: processing,
          failedGenerated: failed,
          generationsToday: gensToday,
          generationsThisMonth: gensThisMonth,
          avgGenerationLength: avgLength
        });
      }

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500/20 text-green-700 border-green-500/30">Completed</Badge>;
      case 'processing':
        return <Badge variant="outline" className="bg-yellow-500/20 text-yellow-700 border-yellow-500/30 animate-pulse">Processing</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Calculate metrics direction - this would be better with historical data
  const metricDirection = {
    today: stats.generationsToday > stats.generationsThisMonth / 30 ? 'up' : 'down',
    thisMonth: stats.generationsThisMonth > stats.totalGenerated / 2 ? 'up' : 'down'
  };

  const renderSkeleton = () => (
    <>
      <Card className="shadow-lg bg-primary/5 border-primary/20 overflow-hidden relative">
        <div className="absolute inset-0 skeleton-pulse" />
        <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:p-6 relative">
          <Skeleton className="h-5 sm:h-6 w-32 sm:w-48" />
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-2 sm:gap-3 md:gap-4 p-3 sm:p-4 md:p-6 pt-0 sm:pt-0 md:pt-0 relative">
          <Skeleton className="h-9 sm:h-12 w-full rounded-md" />
          <Skeleton className="h-9 sm:h-12 w-full rounded-md" />
        </CardContent>
      </Card>

      <div className="grid gap-2 sm:gap-3 md:gap-6 grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="shadow-lg overflow-hidden relative">
            <div className="absolute inset-0 skeleton-pulse" />
            <CardHeader className="px-2 py-2 sm:px-3 sm:py-3 md:p-6 pb-1 md:pb-2 relative">
              <Skeleton className="h-3 sm:h-4 w-16 sm:w-24" />
            </CardHeader>
            <CardContent className="px-2 pb-2 sm:px-3 sm:pb-3 md:px-6 md:pb-6 relative">
              <Skeleton className="h-6 sm:h-8 w-12 sm:w-16" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-2 sm:gap-3 md:gap-6 lg:grid-cols-3 grid-cols-1">
        <div className="lg:col-span-2">
          <Card className="shadow-lg overflow-hidden relative">
            <div className="absolute inset-0 skeleton-pulse" />
            <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:p-6 relative">
              <Skeleton className="h-5 sm:h-6 w-28 sm:w-40" />
              <Skeleton className="h-3 sm:h-4 w-40 sm:w-60 mt-2" />
            </CardHeader>
            <CardContent className="p-3 sm:p-4 md:p-6 pt-1 sm:pt-1 md:pt-2 relative">
              <div className="space-y-2 sm:space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex gap-2 items-center">
                      <Skeleton className="h-4 w-32 sm:w-40 md:w-48" />
                      <Skeleton className="h-4 w-14" />
                    </div>
                    <Skeleton className="h-4 w-10" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        
        <Card className="shadow-lg overflow-hidden relative">
          <div className="absolute inset-0 skeleton-pulse" />
          <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:p-6 relative">
            <Skeleton className="h-5 sm:h-6 w-24 sm:w-32" />
            <Skeleton className="h-3 sm:h-4 w-40 sm:w-48 mt-2" />
          </CardHeader>
          <CardContent className="p-3 sm:p-4 md:p-6 pt-1 sm:pt-1 md:pt-2 relative flex flex-col gap-4">
            <div>
              <div className="flex justify-between mb-2">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-2 w-full" />
              <div className="flex justify-between mt-1">
                <Skeleton className="h-3 w-8" />
                <Skeleton className="h-3 w-12" />
              </div>
            </div>
            
            <div>
              <Skeleton className="h-4 w-24 mb-2" />
              <div className="grid grid-cols-3 gap-1 sm:gap-2">
                <div className="p-1 sm:p-2 border rounded">
                  <Skeleton className="h-4 w-8 mx-auto mb-1" />
                  <Skeleton className="h-3 w-12 mx-auto" />
                </div>
                <div className="p-1 sm:p-2 border rounded">
                  <Skeleton className="h-4 w-8 mx-auto mb-1" />
                  <Skeleton className="h-3 w-12 mx-auto" />
                </div>
                <div className="p-1 sm:p-2 border rounded">
                  <Skeleton className="h-4 w-8 mx-auto mb-1" />
                  <Skeleton className="h-3 w-12 mx-auto" />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="px-3 py-2 sm:px-4 sm:py-3 md:px-6 md:py-3 relative">
            <Skeleton className="h-7 sm:h-8 md:h-9 w-full" />
          </CardFooter>
        </Card>
      </div>
    </>
  );

  // Get the 4 most recent generations
  const recentGenerations = generations.slice(0, 4);

  const dashboardContent = (
    <div className="space-y-4 sm:space-y-6">
      <h1 className="font-headline text-2xl sm:text-3xl font-bold text-foreground truncate">
        Welcome back, {userName}
      </h1>
      
      <Card className="shadow-lg bg-primary/5 border-primary/20">
        <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:p-6">
          <CardTitle className="font-headline text-base sm:text-lg md:text-xl text-primary">Quick Start</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-2 sm:gap-3 md:gap-4 p-3 sm:p-4 md:p-6 pt-0 sm:pt-0 md:pt-0">
          <Button asChild size="lg" className="font-body flex-1 h-auto py-2 sm:py-3">
            <Link href="/employee/generate-voice">
              <Mic2 className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5" /> 
              <span className="text-xs sm:text-sm md:text-base">Generate New Voice</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="font-body flex-1 h-auto py-2 sm:py-3">
            <Link href="/employee/generation-history">
              <HistoryIcon className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5" /> 
              <span className="text-xs sm:text-sm md:text-base">View Generation History</span>
            </Link>
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-2 sm:gap-3 md:gap-6 grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2 px-2 py-2 sm:px-3 sm:py-3 md:p-6 md:pb-2">
            <CardTitle className="text-[9px] sm:text-[10px] md:text-sm font-medium font-body text-muted-foreground">Today's Generations</CardTitle>
            <Calendar className="h-3 w-3 sm:h-4 sm:w-4 md:h-6 md:w-6 text-blue-500" />
          </CardHeader>
          <CardContent className="px-2 pb-2 sm:px-3 sm:pb-3 md:px-6 md:pb-6">
            <div className="text-lg sm:text-xl md:text-3xl font-bold font-headline text-foreground flex items-center gap-1 sm:gap-2">
              {stats.generationsToday}
              {metricDirection.today === 'up' ? 
                <ArrowUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" /> : 
                <ArrowDown className="h-3 w-3 sm:h-4 sm:w-4 text-amber-500" />
              }
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2 px-2 py-2 sm:px-3 sm:py-3 md:p-6 md:pb-2">
            <CardTitle className="text-[9px] sm:text-[10px] md:text-sm font-medium font-body text-muted-foreground">This Month</CardTitle>
            <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 md:h-6 md:w-6 text-violet-500" />
          </CardHeader>
          <CardContent className="px-2 pb-2 sm:px-3 sm:pb-3 md:px-6 md:pb-6">
            <div className="text-lg sm:text-xl md:text-3xl font-bold font-headline text-foreground flex items-center gap-1 sm:gap-2">
              {stats.generationsThisMonth}
              {metricDirection.thisMonth === 'up' ? 
                <ArrowUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" /> : 
                <ArrowDown className="h-3 w-3 sm:h-4 sm:w-4 text-amber-500" />
              }
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2 px-2 py-2 sm:px-3 sm:py-3 md:p-6 md:pb-2">
            <CardTitle className="text-[9px] sm:text-[10px] md:text-sm font-medium font-body text-muted-foreground">Pending Reviews</CardTitle>
            <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4 md:h-6 md:w-6 text-yellow-500" />
          </CardHeader>
          <CardContent className="px-2 pb-2 sm:px-3 sm:pb-3 md:px-6 md:pb-6">
            <div className="text-lg sm:text-xl md:text-3xl font-bold font-headline text-foreground">
              {stats.processingGenerated}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg hover:shadow-primary/20 transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2 px-2 py-2 sm:px-3 sm:py-3 md:p-6 md:pb-2">
            <CardTitle className="text-[9px] sm:text-[10px] md:text-sm font-medium font-body text-muted-foreground">Avg. Text Length</CardTitle>
            <FileAudio className="h-3 w-3 sm:h-4 sm:w-4 md:h-6 md:w-6 text-teal-500" />
          </CardHeader>
          <CardContent className="px-2 pb-2 sm:px-3 sm:pb-3 md:px-6 md:pb-6">
            <div className="text-lg sm:text-xl md:text-3xl font-bold font-headline text-foreground">
              {stats.avgGenerationLength} <span className="text-xs sm:text-sm text-muted-foreground">chars</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-2 sm:gap-3 md:gap-6 lg:grid-cols-3 grid-cols-1">
        <div className="lg:col-span-2">
          <Card className="shadow-lg h-full">
            <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:p-6">
              <CardTitle className="font-headline text-base sm:text-lg md:text-xl">Recent Activity</CardTitle>
              <CardDescription className="font-body text-[10px] sm:text-xs md:text-sm">Your latest voice generations.</CardDescription>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 md:p-6 pt-1 sm:pt-1 md:pt-2">
              <ul className="space-y-1 sm:space-y-2 md:space-y-3 font-body">
                {recentGenerations.length > 0 ? (
                  recentGenerations.map((generation) => (
                    <li key={generation.id} className="flex items-center justify-between text-[10px] sm:text-xs md:text-sm p-1 sm:p-2 rounded-md hover:bg-muted">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 md:gap-3">
                        <div className="truncate pr-2 max-w-[150px] sm:max-w-[200px] md:max-w-[250px]">
                          "{generation.text.substring(0, 30)}{generation.text.length > 30 ? '...' : ''}"
                        </div>
                        <div>
                          {renderStatusBadge(generation.status)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2">
                        <span className="text-muted-foreground text-[8px] sm:text-[10px] md:text-xs whitespace-nowrap">
                          {formatDistanceToNow(parseISO(generation.createdAt), { addSuffix: true })}
                        </span>
                        {generation.status === 'completed' && (
                          <Button variant="ghost" size="sm" className="h-5 sm:h-6 p-0 px-1" asChild>
                            <Link href={`/employee/generation-history?id=${generation.id}`}>
                              <FileAudio className="h-2 w-2 sm:h-3 sm:w-3" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="text-[10px] sm:text-xs md:text-sm p-2 text-muted-foreground text-center">
                    No recent generations found.
                  </li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-lg h-full">
          <CardHeader className="px-3 py-2 sm:px-4 sm:py-3 md:p-6">
            <CardTitle className="font-headline text-base sm:text-lg md:text-xl">Usage Quota</CardTitle>
            <CardDescription className="font-body text-[10px] sm:text-xs md:text-sm">Your current voice generation allocation</CardDescription>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 md:p-6 pt-1 sm:pt-1 md:pt-2 flex flex-col">
            <div className="flex justify-between text-[10px] sm:text-xs md:text-sm mb-2">
              <span>Used</span>
              <span className="font-semibold">{quota.used} ∞</span>
            </div>
            <Progress value={0} className="h-1.5 sm:h-2" />
            <div className="flex justify-between text-[10px] sm:text-xs md:text-sm mt-1 text-muted-foreground">
              <span>0%</span>
              <span>∞ remaining</span>
            </div>
            
            <div className="mt-4 sm:mt-5 md:mt-6 space-y-1 sm:space-y-2">
              <h4 className="text-[10px] sm:text-xs md:text-sm font-medium">Status Breakdown</h4>
              <div className="grid grid-cols-3 gap-1 sm:gap-2 text-[9px] sm:text-[10px] md:text-xs">
                <div className="p-1 sm:p-2 bg-green-50 border border-green-100 rounded flex flex-col items-center">
                  <span className="text-green-700 font-semibold">{stats.completedGenerated}</span>
                  <span className="text-muted-foreground">Completed</span>
                </div>
                <div className="p-1 sm:p-2 bg-yellow-50 border border-yellow-100 rounded flex flex-col items-center">
                  <span className="text-yellow-700 font-semibold">{stats.processingGenerated}</span>
                  <span className="text-muted-foreground">Processing</span>
                </div>
                <div className="p-1 sm:p-2 bg-red-50 border border-red-100 rounded flex flex-col items-center">
                  <span className="text-red-700 font-semibold">{stats.failedGenerated}</span>
                  <span className="text-muted-foreground">Failed</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Error display component
  const errorContent = (
    <>
      <h1 className="font-headline text-2xl sm:text-3xl font-bold text-foreground">Employee Dashboard</h1>
      <Card className="shadow-lg p-6 text-center">
        <CardContent className="pt-6">
          <AlertTriangle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
          <h2 className="font-headline text-xl mb-2">Error Loading Dashboard</h2>
          <p className="font-body text-muted-foreground mb-4">{error}</p>
          <Button onClick={fetchDashboardData}>Retry</Button>
        </CardContent>
      </Card>
    </>
  );

  return (
    <div className="px-1 sm:px-2 md:px-0 max-w-full">
      {error ? (
        <div className="space-y-4 sm:space-y-6 animate-skeleton-fade">
          {errorContent}
        </div>
      ) : (
        <ContentLoader 
          isLoading={isLoading} 
          skeleton={renderSkeleton()}
        >
          {dashboardContent}
        </ContentLoader>
      )}
    </div>
  );
}
