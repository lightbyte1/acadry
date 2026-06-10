"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { getCroppedImg } from "@/lib/cropImage";
import { cn } from "@/lib/utils";
import { Loader2, Pencil, RotateCw, Upload, X } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";

type ImageArea = { x: number; y: number; width: number; height: number };

interface AvatarUploaderProps {
  value?: string;
  onChange: (value: string) => void;
  onError?: (error: string) => void;
  className?: string;
}

export default function AvatarUploader({
  value,
  onChange,
  onError,
  className,
}: AvatarUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(value || null);
  const [isDragging, setIsDragging] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [crop, setCrop] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<ImageArea | null>(
    null
  );

  useEffect(() => {
    setPreview(value || null);
  }, [value]);

  const handleFileSelect = useCallback(
    (file: File) => {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        onError?.("Please select an image file");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        onError?.("Image size must be less than 5MB");
        return;
      }

      // Open crop modal
      const reader = new FileReader();
      reader.onload = () => {
        setImageSrc(reader.result as string);
        setIsOpen(true);
      };
      reader.onerror = () => {
        onError?.("Failed to read image file");
      };
      reader.readAsDataURL(file);
    },
    [onError]
  );

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files?.[0];
      if (file) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    onChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  /** Track crop area */
  const onCropComplete = useCallback(
    (_croppedArea: ImageArea, pixels: ImageArea) => {
      setCroppedAreaPixels(pixels);
    },
    []
  );

  /** Save cropped image */
  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    try {
      setIsSaving(true);
      const croppedUrl = await getCroppedImg(
        imageSrc,
        croppedAreaPixels,
        rotation
      );
      setPreview(croppedUrl);
      onChange(croppedUrl);
      setIsOpen(false);
    } catch (error) {
      onError?.("Failed to crop image");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleCancel = () => {
    setImageSrc(null);
    setIsOpen(false);
    setZoom(1);
    setRotation(0);
    setCrop({ x: 0, y: 0 });
    setCroppedAreaPixels(null);
  };

  const getInitials = () => {
    return "U";
  };

  return (
    <>
      <div className={cn("flex flex-col items-center gap-4", className)}>
        <div
          className={cn("relative", isDragging && "opacity-70")}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          // keep onClick for whole div so clicking any part will open file picker
          onClick={handleClick}
        >
          <div className="group relative overflow-hidden rounded-full">
            <Avatar className="border-border z-0 size-32 cursor-pointer border-2">
              {preview ? (
                <>
                  <AvatarImage src={preview} alt="Avatar preview" />
                  <AvatarFallback>{getInitials()}</AvatarFallback>
                </>
              ) : (
                <AvatarFallback className="bg-muted">
                  <Upload className="text-muted-foreground size-8" />
                </AvatarFallback>
              )}
            </Avatar>
            {/* Pencil button: hover only when group (avatar) is hovered */}
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
              <Pencil className="size-6 text-white" />
            </div>
          </div>
          {preview && (
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-1 right-1 z-20 size-6 rounded-full"
              onClick={handleRemove}
            >
              <X className="size-3" />
            </Button>
          )}
        </div>

        <div className="flex flex-col items-center justify-center">
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" onClick={handleClick}>
              <Upload className="size-4" />
              {preview ? "Change Avatar" : "Upload Avatar"}
            </Button>
            {/* <Button
              type="button"
              variant="destructive"
              onClick={handleRemove}
              disabled={!preview}
            >
              <Trash className="size-4" />
              Remove Avatar
            </Button> */}
          </div>
          {/* <p className="text-muted-foreground mt-2 self-start text-start text-xs">
            PNG, JPG up to 5MB
          </p> */}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInputChange}
          className="hidden"
          aria-label="Upload avatar"
        />
      </div>

      {/* Crop Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">
              Crop your image
            </DialogTitle>
            <DialogDescription className="text-center">
              Scale and reposition your image, if needed.
            </DialogDescription>
          </DialogHeader>
          {imageSrc && (
            <div className="relative h-[320px] w-full">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={1}
                cropShape="round"
                showGrid={false}
                minZoom={1}
                maxZoom={3}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>
          )}
          <div className="flex w-full items-center gap-3 pt-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleRotate}
            >
              <RotateCw className="size-4" />
            </Button>
            <Slider
              min={1}
              max={3}
              step={0.05}
              value={[zoom]}
              onValueChange={(val: number[]) => setZoom(val[0])}
              className="flex-1"
            />
          </div>
          <DialogFooter className="flex items-center justify-between gap-4 sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={isSaving || !croppedAreaPixels}
            >
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                </span>
              ) : (
                "Save Image"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
