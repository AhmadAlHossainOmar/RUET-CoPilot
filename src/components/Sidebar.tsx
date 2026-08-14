import React, { useState, useRef } from 'react';
import { UploadCloud, Trash2, Plus, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { CourseMaterial } from '../types';
import { extractPdfSlides } from '../utils/pdfExtractor';

interface SidebarProps {
  materials: CourseMaterial[];
  onAddMaterial: (material: CourseMaterial) => void;
  onRemoveMaterial: (id: string) => void;
  onLoadSamples: () => void;
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  materials,
  onAddMaterial,
  onRemoveMaterial,
  onLoadSamples,
  isOpen,
  onCloseMobile,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files) as File[];
    if (files.length > 0) {
      await processFiles(files);
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files) as File[];
      await processFiles(files);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const processFiles = async (files: File[]) => {
    setUploadError(null);
    setIsUploading(true);

    for (const file of files) {
      try {
        const sizeFormatted =
          file.size < 1024 * 1024
            ? `${(file.size / 1024).toFixed(1)} KB`
            : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

        const { pageCount, slides } = await extractPdfSlides(file);

        const match = file.name.match(/([A-Za-z]{2,4}\s?-?\d{4})/i);
        const courseCode = match ? match[1].toUpperCase() : undefined;

        const newMaterial: CourseMaterial = {
          id: `mat-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          name: file.name,
          courseCode,
          pageCount,
          sizeFormatted,
          uploadedAt: new Date().toISOString().split('T')[0],
          slides,
        };

        onAddMaterial(newMaterial);
      } catch (err: any) {
        console.error('Error processing file:', err);
        setUploadError(`Failed to parse "${file.name}". Please upload a valid PDF.`);
      }
    }

    setIsUploading(false);
  };

  return (
    <>
      {/* Mobile Backdrop: Below 900px only */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs min-[900px]:hidden"
        />
      )}

      {/* Sidebar: Fixed drawer below 900px, static fixed-width column above 900px */}
      <aside
        className={`fixed min-[900px]:static inset-y-0 left-0 z-50 min-[900px]:z-auto w-72 shrink-0 h-full bg-[#0f0f0f] border-r border-[#262626] flex flex-col transition-transform duration-300 ease-in-out min-[900px]:transition-none min-[900px]:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full min-[900px]:translate-x-0'
        }`}
      >
        {/* Upload Dropzone Header */}
        <div className="p-4 border-b border-[#262626] space-y-3 shrink-0">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer group relative border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center gap-2 bg-[#171717] transition-colors ${
              isDragging
                ? 'border-indigo-500 bg-indigo-500/10'
                : 'border-[#404040] hover:border-indigo-500'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              multiple
              onChange={handleFileInputChange}
              className="hidden"
            />

            <div className="flex flex-col items-center justify-center gap-1.5 text-center">
              {isUploading ? (
                <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
              ) : (
                <UploadCloud className="w-6 h-6 text-neutral-400 group-hover:text-indigo-400 transition-colors" />
              )}
              <span className="text-sm font-medium text-neutral-200">
                {isUploading ? 'Extracting slides...' : 'Upload Slides/PDF'}
              </span>
              <span className="text-[10px] text-neutral-500">
                Drag &amp; drop or click to browse
              </span>
            </div>
          </div>

          {uploadError && (
            <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>

        {/* Uploaded Materials Section */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-widest">
              Materials
            </h3>
            <span className="text-[10px] text-neutral-500 bg-[#171717] border border-[#262626] px-2 py-0.5 rounded-full font-semibold">
              {materials.length}
            </span>
          </div>

          {materials.length === 0 ? (
            <div className="text-center py-8 px-2 space-y-3">
              <p className="text-xs text-neutral-500 leading-relaxed">
                Upload your course slides to get started studying with AI.
              </p>
              <button
                onClick={onLoadSamples}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Load Sample Slides</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {materials.map((mat) => (
                <div
                  key={mat.id}
                  className="group flex items-center justify-between p-3 rounded-lg bg-[#1a1a1a] border border-[#262626] hover:border-[#404040] transition-colors gap-2"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden min-w-0 flex-1">
                    <div className="w-8 h-8 bg-red-500/20 text-red-400 rounded flex items-center justify-center text-[10px] font-bold shrink-0">
                      PDF
                    </div>
                    <div className="overflow-hidden min-w-0 flex-1">
                      <div
                        title={mat.name}
                        className="text-xs sm:text-sm font-medium text-neutral-200 truncate"
                      >
                        {mat.name}
                      </div>
                      <div className="text-[10px] text-neutral-500 flex items-center gap-2 truncate">
                        <span>{mat.pageCount} Pages</span>
                        <span>•</span>
                        <span>{mat.sizeFormatted}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onRemoveMaterial(mat.id)}
                    title="Remove material"
                    className="text-neutral-500 hover:text-red-400 p-1 transition-colors cursor-pointer shrink-0"
                    aria-label={`Remove ${mat.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Footer with Engine Status & Quick Actions */}
        <div className="p-3 border-t border-[#262626] bg-[#0f0f0f] flex flex-col gap-2 shrink-0">
          {materials.length > 0 && (
            <div className="flex items-center justify-between px-1 text-xs">
              <button
                onClick={onLoadSamples}
                className="text-[11px] text-neutral-500 hover:text-indigo-400 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-indigo-400" />
                <span>Reset Samples</span>
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add More</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-2.5 px-2 py-1.5 bg-[#171717] rounded-lg border border-[#262626]">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-neutral-400 font-medium">AI Engine Online</span>
          </div>
        </div>
      </aside>
    </>
  );
};

