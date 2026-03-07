"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings as SettingsIcon, Bot, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    app_name: "",
    maintenance_mode: "false",
    admin_email: "",
    elevenlabs_api_key: "",
    telegram_bot_token: ""
  });

  // Load settings from the database
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/settings');
        if (response.ok) {
          const data = await response.json();
          
          // Check if data.settings exists and is an array
          if (data.settings && Array.isArray(data.settings)) {
            const settingsMap = {};
            data.settings.forEach(setting => {
              settingsMap[setting.key] = setting.value;
            });
            setSettings({
              app_name: settingsMap.app_name || "",
              maintenance_mode: settingsMap.maintenance_mode || "false",
              admin_email: settingsMap.admin_email || "",
              elevenlabs_api_key: settingsMap.elevenlabs_api_key || "",
              telegram_bot_token: settingsMap.telegram_bot_token || ""
            });
          } else {
            console.error("Settings data is not in expected format:", data);
            toast({
              title: "Warning",
              description: "Settings data format is unexpected",
              variant: "destructive"
            });
          }
        } else {
          console.error("Failed to fetch settings");
          toast({
            title: "Error",
            description: "Failed to load settings",
            variant: "destructive"
          });
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
        toast({
          title: "Error",
          description: "Failed to load settings",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, [toast]);

  // Handle input changes
  const handleChange = (key: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Handle toggle for maintenance mode
  const handleToggleMaintenanceMode = () => {
    const newValue = settings.maintenance_mode === "true" ? "false" : "true";
    handleChange("maintenance_mode", newValue);
  };

  // Save general settings
  const saveGeneralSettings = async () => {
    setIsSaving(true);
    try {
      const generalSettingsToSave = [
        { key: "app_name", value: settings.app_name },
        { key: "maintenance_mode", value: settings.maintenance_mode },
        { key: "admin_email", value: settings.admin_email }
      ];

      const results = await Promise.all(
        generalSettingsToSave.map(setting => 
          fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(setting)
          })
        )
      );

      if (results.every(res => res.ok)) {
        toast({
          title: "Success",
          description: "General settings saved successfully"
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to save some settings",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error saving settings:", error);
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Save integration settings
  const saveIntegrationSettings = async () => {
    setIsSaving(true);
    try {
      const integrationSettingsToSave = [
        { key: "elevenlabs_api_key", value: settings.elevenlabs_api_key },
        { key: "telegram_bot_token", value: settings.telegram_bot_token }
      ];

      const results = await Promise.all(
        integrationSettingsToSave.map(setting => 
          fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(setting)
          })
        )
      );

      if (results.every(res => res.ok)) {
        toast({
          title: "Success",
          description: "Integration settings saved successfully"
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to save some integration settings",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error saving integration settings:", error);
      toast({
        title: "Error",
        description: "Failed to save integration settings",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-3xl font-bold text-foreground">Admin Settings</h1>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-xl flex items-center">
            <SettingsIcon className="mr-2 h-6 w-6 text-primary" />
            General Settings
          </CardTitle>
          <CardDescription className="font-body">Manage general application settings and configurations.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="appName" className="font-body">Application Name</Label>
            <Input 
              id="appName" 
              value={settings.app_name} 
              onChange={(e) => handleChange("app_name", e.target.value)} 
              className="font-body" 
            />
          </div>
          
          <div className="flex items-center justify-between space-x-2 p-4 border rounded-lg" style={{display: 'none'}}>
            <div>
              <Label htmlFor="maintenanceMode" className="font-body text-base">Maintenance Mode</Label>
              <p className="text-sm text-muted-foreground font-body">Temporarily disable access for users.</p>
            </div>
            <Switch 
              id="maintenanceMode" 
              checked={settings.maintenance_mode === "true"} 
              onCheckedChange={handleToggleMaintenanceMode} 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="adminEmail" className="font-body">Administrator Email</Label>
            <Input 
              id="adminEmail" 
              type="email" 
              value={settings.admin_email}
              onChange={(e) => handleChange("admin_email", e.target.value)} 
              className="font-body" 
            />
          </div>
          <Button 
            className="font-body" 
            onClick={saveGeneralSettings} 
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save General Settings"
            )}
          </Button>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-xl flex items-center">
            <Bot className="mr-2 h-6 w-6 text-primary" />
            API Keys & Integrations
          </CardTitle>
          <CardDescription className="font-body">Manage third-party API keys and service integrations, including your Telegram Bot.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="elevenLabsApiKey" className="font-body">ElevenLabs API Key</Label>
            <Input 
              id="elevenLabsApiKey" 
              type="password" 
              value={settings.elevenlabs_api_key}
              onChange={(e) => handleChange("elevenlabs_api_key", e.target.value)}
              placeholder="Enter ElevenLabs API Key" 
              className="font-body" 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="telegramBotToken" className="font-body">Telegram Bot Token</Label>
            <Input 
              id="telegramBotToken" 
              type="password" 
              value={settings.telegram_bot_token}
              onChange={(e) => handleChange("telegram_bot_token", e.target.value)}
              placeholder="Enter Telegram Bot Token" 
              className="font-body" 
            />
          </div>
          <Button 
            className="font-body" 
            onClick={saveIntegrationSettings} 
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Integrations"
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
