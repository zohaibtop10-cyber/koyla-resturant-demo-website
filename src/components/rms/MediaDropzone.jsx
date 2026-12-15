import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, Trash2, Loader2 } from 'lucide-react';
import { uploadMediaFile } from '../../services/restaurantStore';
import { sound } from '../../utils/audio';

export default function MediaDropzone({
  label,
  value,
  onChange,
  accept = 'image/*',
  compact = false,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const fileInputRef = useRef(null);

  const handleFiles = async (files) => {
    const file = files?.[0];
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) {
      setUploadErr('Only image files (PNG, JPG, WebP, SVG) are allowed.');
      return;
    }
    setUploadErr('');
    setIsUploading(true);
    try {
      const url = await uploadMediaFile(file);
      sound.playChime();
      onChange(url);
    } catch (err) {
      setUploadErr('Upload failed. Try a smaller image or paste image URL.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-black/40 border border-white/10 rounded-2xl p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-bold text-white/75 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-[#FF5500]" />
          <span>{label}</span>
        </label>
        {value && (
          <button
            type="button"
            onClick={() => {
              sound.playPop();
              onChange('');
            }}
            className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {/* Drag & Drop Zone (Images Only) */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 ${
          isDragging
            ? 'border-[#FF5500] bg-[#FF5500]/15 scale-[1.01]'
            : 'border-white/15 hover:border-[#FFA000]/60 bg-black/30'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        {isUploading ? (
          <div className="flex items-center gap-2 text-xs text-[#FFA000] py-1">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Uploading image...</span>
          </div>
        ) : (
          <>
            <UploadCloud className="w-5 h-5 text-[#FF5500]" />
            <span className="text-[11px] font-semibold text-white/80">
              Drag & Drop Image here or <span className="text-[#FFA000] underline">Browse Image</span>
            </span>
          </>
        )}
      </div>

      {uploadErr && <p className="text-[10px] text-red-400">{uploadErr}</p>}

      {/* Image URL Input Fallback */}
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Or paste image URL (https://...)"
        className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-[11px] text-white outline-none focus:border-[#FF5500]"
      />

      {/* Live Image Preview */}
      {value && !compact && (
        <img
          src={value}
          alt={label}
          className="w-full h-28 object-cover rounded-xl border border-white/10"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      )}
    </div>
  );
}
