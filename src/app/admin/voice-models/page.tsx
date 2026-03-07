"use client";

import { useState, useEffect, type ChangeEvent, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Edit2, Trash2, FileAudio, Loader2, AlertTriangle } from 'lucide-react';
import type { VoiceModel } from '@/lib/types';
import { AudioPlayer } from '@/components/ui/audio-player';
import { Textarea } from '@/components/ui/textarea';

type VoiceModelFormData = Omit<VoiceModel, 'id'> & { audioSampleFile?: File | null; };

const initialFormData: VoiceModelFormData = {
  modelName: '',
  description: '',
  elevenLabsVoiceId: '',
  audioSampleFileName: '',
  audioSampleFile: null,
};

export default function VoiceModelsPage() {
  const { toast } = useToast();
  const [models, setModels] = useState<VoiceModel[]>([]);
  const [formData, setFormData] = useState<VoiceModelFormData>(initialFormData);
  const [editingModel, setEditingModel] = useState<VoiceModel | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [modelToDelete, setModelToDelete] = useState<VoiceModel | null>(null);
  const [isDeletingModel, setIsDeletingModel] = useState(false);

  // Fetch voice models from the API
  const fetchModels = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/voice-models');
      const data = await response.json();
      
      if (data.success) {
        setModels(data.models);
      } else {
        toast({ title: "Error", description: data.error || "Failed to fetch models", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to fetch voice models", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, audioSampleFile: e.target.files![0] }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Upload audio file if present
      let audioSampleFileName = formData.audioSampleFileName;
      
      if (formData.audioSampleFile) {
        const fileFormData = new FormData();
        fileFormData.append('audioFile', formData.audioSampleFile);
        
        const uploadResponse = await fetch('/api/voice-models/upload', {
          method: 'POST',
          body: fileFormData,
        });
        
        const uploadData = await uploadResponse.json();
        
        if (!uploadData.success) {
          throw new Error(uploadData.error || "Failed to upload audio sample");
        }
        
        audioSampleFileName = uploadData.filename;
      }
      
      // Prepare model data for submission
      const modelData = {
        ...(editingModel ? { id: editingModel.id } : {}),
        modelName: formData.modelName,
        description: formData.description,
        elevenLabsVoiceId: formData.elevenLabsVoiceId,
        audioSampleFileName: audioSampleFileName || (editingModel?.audioSampleFileName || null),
      };
      
      // Save to API
      const url = '/api/voice-models';
      const method = editingModel ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(modelData),
      });
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || `Failed to ${editingModel ? 'update' : 'add'} voice model`);
      }
      
      toast({ 
        title: editingModel ? "Model Updated" : "Model Added", 
        description: `${formData.modelName} has been ${editingModel ? 'updated' : 'added'}.` 
      });
      
      // Refresh models list
      fetchModels();
      resetFormAndDialog();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to save model";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (model: VoiceModel) => {
    setEditingModel(model);
    setFormData({
      modelName: model.modelName,
      description: model.description || '',
      elevenLabsVoiceId: model.elevenLabsVoiceId,
      audioSampleFileName: model.audioSampleFileName || '',
      audioSampleFile: null, // File cannot be pre-filled for security reasons
    });
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (model: VoiceModel) => {
    setModelToDelete(model);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!modelToDelete) return;
    
    setIsDeletingModel(true);
    
    try {
      const response = await fetch(`/api/voice-models?id=${modelToDelete.id}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || "Failed to delete voice model");
      }
      
      toast({ title: "Model Deleted", description: `${modelToDelete.modelName} has been deleted.` });
      fetchModels();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete model";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally {
      setIsDeletingModel(false);
      setIsDeleteDialogOpen(false);
      setModelToDelete(null);
    }
  };

  const resetFormAndDialog = () => {
    setFormData(initialFormData);
    setEditingModel(null);
    setIsDialogOpen(false);
  };

  const resetDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setModelToDelete(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold text-foreground">Manage Voice Models</h1>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { if(!open) resetFormAndDialog(); else setIsDialogOpen(true);}}>
          <DialogTrigger asChild>
            <Button className="font-body" onClick={() => setIsDialogOpen(true)}>
              <PlusCircle className="mr-2 h-5 w-5" /> Add New Model
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg bg-slate-950 border-slate-800 text-white">
            <DialogHeader className="pb-4 border-b border-slate-800">
              <DialogTitle className="font-headline text-2xl">{editingModel ? "Edit" : "Add New"} Voice Model</DialogTitle>
              <DialogDescription className="font-body text-slate-400">
                {editingModel ? "Update the details for this voice model." : "Fill in the details for the new voice model."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-5 py-5">
              <div className="space-y-2">
                <Label htmlFor="modelName" className="font-body text-white">Model Name</Label>
                <Input 
                  id="modelName" 
                  name="modelName" 
                  value={formData.modelName} 
                  onChange={handleInputChange} 
                  required 
                  placeholder="e.g., Professional Narrator"
                  className="font-body bg-slate-900 border-slate-700 focus-visible:ring-blue-500" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description" className="font-body text-white">Description (Optional)</Label>
                <Textarea 
                  id="description" 
                  name="description" 
                  value={formData.description} 
                  onChange={handleInputChange} 
                  placeholder="Describe the voice characteristics and suitable use cases"
                  className="font-body bg-slate-900 border-slate-700 focus-visible:ring-blue-500 min-h-[80px]" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="elevenLabsVoiceId" className="font-body text-white">ElevenLabs Voice ID</Label>
                <Input 
                  id="elevenLabsVoiceId" 
                  name="elevenLabsVoiceId" 
                  value={formData.elevenLabsVoiceId} 
                  onChange={handleInputChange} 
                  required
                  placeholder="e.g., narrator-voice-id" 
                  className="font-body bg-slate-900 border-slate-700 focus-visible:ring-blue-500" 
                />
                <p className="text-xs text-slate-400">The unique identifier for this voice in ElevenLabs</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="audioSampleFile" className="font-body text-white">Audio Sample</Label>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('audioSampleFile')?.click()}
                    className="text-white bg-slate-800 hover:bg-slate-700 border-slate-700"
                  >
                    Choose file
                  </Button>
                  <span className="text-sm text-slate-400">
                    {formData.audioSampleFile 
                      ? formData.audioSampleFile.name 
                      : editingModel?.audioSampleFileName 
                        ? editingModel.audioSampleFileName 
                        : "No file chosen"}
                  </span>
                </div>
                <Input 
                  id="audioSampleFile" 
                  name="audioSampleFile" 
                  type="file" 
                  accept="audio/*" 
                  onChange={handleFileChange} 
                  className="hidden" 
                />
                <p className="text-xs text-slate-400">
                  Supported formats: MP3, WAV, OGG, M4A (max 10MB)
                  {editingModel && editingModel.audioSampleFileName && !formData.audioSampleFile && (
                    <span className="block mt-1">Current sample: {editingModel.audioSampleFileName}</span>
                  )}
                </p>
              </div>
              <DialogFooter className="pt-3 border-t border-slate-800 mt-5">
                <DialogClose asChild>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={resetFormAndDialog} 
                    className="font-body bg-slate-800 hover:bg-slate-700 text-white border-slate-700"
                  >
                    Cancel
                  </Button>
                </DialogClose>
                <Button 
                  type="submit" 
                  disabled={isSubmitting} 
                  className="font-body bg-blue-600 hover:bg-blue-500 text-white"
                >
                  {isSubmitting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {editingModel ? 'Updating...' : 'Adding...'}</>
                  ) : (
                    editingModel ? 'Update Model' : 'Add Model'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={(open) => { if(!open) resetDeleteDialog(); }}>
        <DialogContent className="sm:max-w-md bg-slate-950 border-slate-800 text-white">
          <DialogHeader className="pb-2">
            <DialogTitle className="font-headline text-xl flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
              Delete Voice Model
            </DialogTitle>
            <DialogDescription className="font-body text-slate-400 pt-2">
              Are you sure you want to delete {modelToDelete?.modelName}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-slate-300">
              All data associated with this voice model, including any audio samples, will be permanently removed.
            </p>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <DialogClose asChild>
              <Button 
                type="button" 
                variant="outline" 
                onClick={resetDeleteDialog} 
                className="font-body bg-slate-800 hover:bg-slate-700 text-white border-slate-700"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              className="font-body bg-red-600 hover:bg-red-700 text-white"
              onClick={handleDeleteConfirm}
              disabled={isDeletingModel}
            >
              {isDeletingModel ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Deleting...</>
              ) : (
                'Delete Model'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-xl">Voice Models</CardTitle>
          <CardDescription className="font-body">
            Manage your voice models and audio samples
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : models.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-body">Name</TableHead>
                  <TableHead className="font-body">ElevenLabs ID</TableHead>
                  <TableHead className="font-body">Sample</TableHead>
                  <TableHead className="font-body text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {models.map((model) => (
                  <TableRow key={model.id}>
                    <TableCell className="font-semibold font-body">{model.modelName}</TableCell>
                    <TableCell className="font-body text-sm">{model.elevenLabsVoiceId}</TableCell>
                    <TableCell className="font-body">
                      {model.audioSampleFileName ? (
                        <AudioPlayer src={`/api/audio/${model.audioSampleFileName}`} />
                      ) : (
                        <span className="text-muted-foreground text-sm">No sample</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="icon" onClick={() => handleEdit(model)}>
                        <Edit2 className="h-4 w-4" />
                         <span className="sr-only">Edit</span>
                      </Button>
                      <Button variant="destructive" size="icon" onClick={() => handleDeleteClick(model)}>
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="font-body text-muted-foreground text-center py-8">No voice models found. Add one to get started!</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
