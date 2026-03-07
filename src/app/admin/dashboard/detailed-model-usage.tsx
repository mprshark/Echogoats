"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface VoiceUsageData {
  id: string;
  voiceId: string;
  modelId: string;
  modelName: string;
  usageCount: number;
  date: string;
  createdAt: string;
}

interface ModelStats {
  id: string;
  name: string;
  totalUsage: number;
  percentageOfTotal: number;
  dailyAverage: number;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
}

export default function DetailedModelUsage() {
  const [voiceUsageData, setVoiceUsageData] = useState<VoiceUsageData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modelStats, setModelStats] = useState<ModelStats[]>([]);
  const [totalUsage, setTotalUsage] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");

  const COLORS = [
    "#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#a4de6c", 
    "#d0ed57", "#83a6ed", "#8dd1e1", "#a4a1fb", "#d6b4fc"
  ];

  useEffect(() => {
    const fetchVoiceUsageData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/admin/voice-usage-stats');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch voice usage data: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (!result.data || !Array.isArray(result.data) || result.data.length === 0) {
          console.warn("No voice usage data available");
          setVoiceUsageData([]);
          setIsLoading(false);
          return;
        }
        
        const data = result.data as VoiceUsageData[];
        setVoiceUsageData(data);
        
        // Calculate model statistics
        calculateModelStatistics(data);
        
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching voice usage data:", error);
        setIsLoading(false);
      }
    };
    
    fetchVoiceUsageData();
  }, []);
  
  const calculateModelStatistics = (data: VoiceUsageData[]) => {
    // Group by model
    const modelGroups: Record<string, {
      id: string,
      name: string,
      totalUsage: number,
      dailyUsage: Record<string, number>,
      recentDays: number[],
      olderDays: number[]
    }> = {};
    
    let total = 0;
    
    // Process all data points
    data.forEach(item => {
      total += item.usageCount;
      
      if (!modelGroups[item.modelId]) {
        modelGroups[item.modelId] = {
          id: item.modelId,
          name: item.modelName,
          totalUsage: 0,
          dailyUsage: {},
          recentDays: [],
          olderDays: []
        };
      }
      
      modelGroups[item.modelId].totalUsage += item.usageCount;
      
      if (!modelGroups[item.modelId].dailyUsage[item.date]) {
        modelGroups[item.modelId].dailyUsage[item.date] = 0;
      }
      modelGroups[item.modelId].dailyUsage[item.date] += item.usageCount;
      
      // Determine if this is a recent day (last 7 days) or older
      const itemDate = new Date(item.date);
      const today = new Date();
      const daysDiff = Math.floor((today.getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff <= 7) {
        modelGroups[item.modelId].recentDays.push(item.usageCount);
      } else {
        modelGroups[item.modelId].olderDays.push(item.usageCount);
      }
    });
    
    setTotalUsage(total);
    
    // Calculate statistics for each model
    const stats: ModelStats[] = Object.values(modelGroups).map(model => {
      // Calculate daily average
      const daysCount = Object.keys(model.dailyUsage).length || 1;
      const dailyAverage = model.totalUsage / daysCount;
      
      // Calculate trend
      const recentAvg = model.recentDays.length > 0 
        ? model.recentDays.reduce((sum, val) => sum + val, 0) / model.recentDays.length 
        : 0;
        
      const olderAvg = model.olderDays.length > 0 
        ? model.olderDays.reduce((sum, val) => sum + val, 0) / model.olderDays.length 
        : 0;
      
      let trend: 'up' | 'down' | 'stable' = 'stable';
      let trendPercentage = 0;
      
      if (olderAvg > 0) {
        const change = ((recentAvg - olderAvg) / olderAvg) * 100;
        trendPercentage = Math.abs(Math.round(change));
        trend = change > 2 ? 'up' : change < -2 ? 'down' : 'stable';
      } else if (recentAvg > 0) {
        trend = 'up';
        trendPercentage = 100;
      }
      
      return {
        id: model.id,
        name: model.name,
        totalUsage: model.totalUsage,
        percentageOfTotal: Math.round((model.totalUsage / total) * 100),
        dailyAverage: Math.round(dailyAverage * 10) / 10,
        trend,
        trendPercentage
      };
    });
    
    // Sort by total usage
    stats.sort((a, b) => b.totalUsage - a.totalUsage);
    
    setModelStats(stats);
  };
  
  const renderTrendBadge = (trend: 'up' | 'down' | 'stable', percentage: number) => {
    if (trend === 'up') {
      return <Badge className="bg-green-500">↑ {percentage}%</Badge>;
    } else if (trend === 'down') {
      return <Badge className="bg-red-500">↓ {percentage}%</Badge>;
    } else {
      return <Badge className="bg-gray-500">→ Stable</Badge>;
    }
  };
  
  if (isLoading) {
    return (
      <Card className="shadow-md border border-border">
        <CardHeader className="bg-primary/5 border-b border-border px-4 py-3 sm:p-6">
          <CardTitle className="font-headline text-lg sm:text-xl text-primary">Detailed Model Usage</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 sm:pt-6 p-2 sm:p-6">
          <div className="flex items-center justify-center h-[300px]">
            <p className="text-muted-foreground">Loading data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  if (modelStats.length === 0) {
    return (
      <Card className="shadow-md border border-border">
        <CardHeader className="bg-primary/5 border-b border-border px-4 py-3 sm:p-6">
          <CardTitle className="font-headline text-lg sm:text-xl text-primary">Detailed Model Usage</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 sm:pt-6 p-2 sm:p-6">
          <div className="flex flex-col items-center justify-center h-[300px]">
            <p className="text-muted-foreground mb-2">No model usage data available</p>
            <p className="text-xs text-muted-foreground max-w-md text-center">
              This section will display detailed statistics about voice model usage once data is available.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="shadow-md border border-border">
      <CardHeader className="bg-primary/5 border-b border-border px-4 py-3 sm:p-6">
        <CardTitle className="font-headline text-lg sm:text-xl text-primary">Detailed Model Usage</CardTitle>
      </CardHeader>
      <CardContent className="pt-4 sm:pt-6 p-2 sm:p-6">
        <Tabs defaultValue="overview" onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="table">Detailed Table</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-2">Distribution by Model</h3>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={modelStats}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="totalUsage"
                        nameKey="name"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {modelStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name) => [`${value} uses`, name]} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              <div className="bg-muted rounded-lg p-4">
                <h3 className="text-sm font-medium mb-2">Usage Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Generations</span>
                    <span className="font-medium">{totalUsage.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Models Used</span>
                    <span className="font-medium">{modelStats.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Most Used Model</span>
                    <span className="font-medium">{modelStats[0]?.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Least Used Model</span>
                    <span className="font-medium">{modelStats[modelStats.length-1]?.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Fastest Growing</span>
                    <span className="font-medium">
                      {modelStats.filter(m => m.trend === 'up').sort((a, b) => b.trendPercentage - a.trendPercentage)[0]?.name || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-muted rounded-lg p-4">
              <h3 className="text-sm font-medium mb-2">Top Models</h3>
              <div className="space-y-2">
                {modelStats.slice(0, 3).map((model, index) => (
                  <div key={model.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                      <span className="text-sm">{model.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{model.totalUsage.toLocaleString()} uses</span>
                      <span className="text-xs text-muted-foreground">({model.percentageOfTotal}%)</span>
                      {renderTrendBadge(model.trend, model.trendPercentage)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="table">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Model Name</TableHead>
                    <TableHead className="text-right">Total Usage</TableHead>
                    <TableHead className="text-right">% of Total</TableHead>
                    <TableHead className="text-right">Daily Avg</TableHead>
                    <TableHead className="text-right">Trend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {modelStats.map((model) => (
                    <TableRow key={model.id}>
                      <TableCell className="font-medium">{model.name}</TableCell>
                      <TableCell className="text-right">{model.totalUsage.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{model.percentageOfTotal}%</TableCell>
                      <TableCell className="text-right">{model.dailyAverage}</TableCell>
                      <TableCell className="text-right">{renderTrendBadge(model.trend, model.trendPercentage)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
} 