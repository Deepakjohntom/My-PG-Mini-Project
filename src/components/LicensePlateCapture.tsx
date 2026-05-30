import { useState, useRef } from 'react';
import { Upload, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import api from '@/api/axios';

interface LicensePlateCaptureProps {
  onPlateDetected: (plateNumber: string) => void;
}

export function LicensePlateCapture({ onPlateDetected }: LicensePlateCaptureProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImage = async (file: File) => {
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('image', file, file.name);

      const { data } = await api.post('/detect-plate', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.success && data.plateNumber) {
        onPlateDetected(data.plateNumber);
        toast.success(`Plate detected: ${data.plateNumber}`);
        setPreviewImage(null);
      } else {
        toast.error(data.error || 'Could not detect a plate. Please try again or enter manually.');
      }
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to process image. Please try again.';
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setPreviewImage(e.target?.result as string);
    reader.readAsDataURL(file);
    processImage(file);
    event.target.value = '';
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Upload a clear photo of your car's number plate for auto-detection
      </p>

      {previewImage ? (
        <div className="relative">
          <img
            src={previewImage}
            alt="Car preview"
            className="w-full h-32 object-cover rounded-xl border border-border"
          />
          {isProcessing && (
            <div className="absolute inset-0 bg-background/80 rounded-xl flex items-center justify-center">
              <div className="flex items-center gap-2 text-primary">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm font-medium">Detecting plate...</span>
              </div>
            </div>
          )}
          {!isProcessing && (
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-2 right-2 p-1 bg-background/80 rounded-full hover:bg-background"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
        >
          <Upload className="w-4 h-4 mr-2" />
          Upload Photo
        </Button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
