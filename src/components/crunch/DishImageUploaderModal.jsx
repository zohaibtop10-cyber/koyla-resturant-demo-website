import React, { useState, useRef } from 'react';
import { X, Upload, Sparkles, Sliders, RefreshCw, Check } from 'lucide-react';
import { removeImageBackground } from '../../utils/removeBackground';

export default function DishImageUploaderModal({ dish, isOpen, onClose, onApplyCutout, onResetDefault }) {
  const [originalFileUrl, setOriginalFileUrl] = useState(null);
  const [processedCutout, setProcessedCutout] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [tolerance, setTolerance] = useState(42);
  const fileInputRef = useRef(null);

  if (!isOpen || !dish) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setOriginalFileUrl(previewUrl);
    processBackgroundRemoval(file, tolerance);
  };

  const processBackgroundRemoval = async (fileOrUrl, tol) => {
    setIsProcessing(true);
    try {
      const transparentPng = await removeImageBackground(fileOrUrl, {
        tolerance: tol,
        feather: 5,
        edgeSensitivity: 1.2
      });
      setProcessedCutout(transparentPng);
    } catch (err) {
      console.error('Background removal error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToleranceChange = (newTol) => {
    setTolerance(newTol);
    if (originalFileUrl) {
      processBackgroundRemoval(originalFileUrl, newTol);
    }
  };

  const handleApply = () => {
    if (processedCutout) {
      onApplyCutout(dish.id, processedCutout);
      onClose();
    }
  };

  const handleReset = () => {
    onResetDefault(dish.id);
    setOriginalFileUrl(null);
    setProcessedCutout(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-3xl bg-[#14161f] border border-[#2a2e3d] p-6 sm:p-7 shadow-2xl space-y-5 select-none">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F8B12C]" />
              <span className="text-xs font-bold text-[#F8B12C] uppercase tracking-wider">
                Instant Background Remover
              </span>
            </div>
            <h3 className="font-bold text-xl text-white mt-0.5">
              Customize: {dish.name}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Dropzone */}
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/20 hover:border-[#FF5500] rounded-2xl p-6 text-center cursor-pointer transition-all bg-white/[0.02] hover:bg-[#FF5500]/5 group"
          >
            <div className="w-12 h-12 rounded-full bg-[#FF5500]/15 text-[#FF5500] flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Upload className="w-6 h-6" />
            </div>
            <p className="font-bold text-sm text-white">
              Click or drag any dish image here
            </p>
            <p className="text-xs text-stone-400 mt-1">
              Supports JPEG, PNG, WebP — Background will be automatically removed
            </p>
          </div>
        </div>

        {/* Preview Side-by-Side */}
        {(originalFileUrl || processedCutout) && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-3">
              {/* Original Preview */}
              <div className="bg-[#0b0c10] rounded-xl p-2.5 border border-white/10 text-center">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1.5">
                  Original Image
                </span>
                <div className="aspect-[4/3] rounded-lg overflow-hidden bg-black/40 flex items-center justify-center">
                  <img
                    src={originalFileUrl}
                    alt="Original"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              {/* Cutout Preview (Floating on card dark background) */}
              <div className="bg-[#13151b] rounded-xl p-2.5 border border-[#F8B12C]/40 text-center relative">
                <div className="flex items-center justify-center gap-1 mb-1.5">
                  <span className="text-[10px] font-bold text-[#F8B12C] uppercase tracking-wider">
                    Transparent Object
                  </span>
                  {isProcessing && (
                    <RefreshCw className="w-3 h-3 text-[#F8B12C] animate-spin" />
                  )}
                </div>
                <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#13151b] flex items-center justify-center relative shadow-inner">
                  {/* Checkerboard hint or dark background */}
                  <div
                    className="absolute inset-0 opacity-15"
                    style={{
                      backgroundImage: 'radial-gradient(#F8B12C 1px, transparent 1px)',
                      backgroundSize: '12px 12px',
                    }}
                  />
                  {processedCutout ? (
                    <img
                      src={processedCutout}
                      alt="Cutout Preview"
                      className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.95)] z-10"
                    />
                  ) : (
                    <span className="text-xs text-stone-500">Processing...</span>
                  )}
                </div>
              </div>
            </div>

            {/* Tolerance Fine-Tuning Slider */}
            <div className="bg-[#0b0c10] rounded-xl p-3 border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-300 font-semibold flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-orange-400" />
                  <span>Cutout Sensitivity (Tolerance)</span>
                </span>
                <span className="font-mono text-[#F8B12C] font-bold">{tolerance}</span>
              </div>
              <input
                type="range"
                min="15"
                max="80"
                value={tolerance}
                onChange={(e) => handleToleranceChange(Number(e.target.value))}
                className="w-full accent-[#FF5500] cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-2 flex items-center justify-between border-t border-white/10">
          <button
            onClick={handleReset}
            className="text-xs text-stone-400 hover:text-white transition cursor-pointer"
          >
            Reset Default Image
          </button>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-stone-300 hover:text-white bg-white/5 hover:bg-white/10 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              disabled={!processedCutout || isProcessing}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#ff6a00] hover:from-[#E64A00] hover:to-[#FF5500] text-white text-xs font-extrabold shadow-[0_2px_12px_rgba(255,87,34,0.45)] disabled:opacity-50 transition cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Apply to Card</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
