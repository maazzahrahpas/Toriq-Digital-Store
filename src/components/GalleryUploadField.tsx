import React, { useRef, useState } from 'react';
import { Upload, Trash2, Plus, AlertCircle, RefreshCw, Star } from 'lucide-react';

interface GalleryUploadFieldProps {
  label: string;
  images: string[];
  onChange: (newImages: string[]) => void;
  helperText?: string;
}

const MAX_GALLERY_ITEMS = 6;
const MAX_GALLERY_ITEM_DATA_URI = 150000;

export const GalleryUploadField: React.FC<GalleryUploadFieldProps> = ({
  label,
  images = [],
  onChange,
  helperText
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | File[]) => {
    setError(null);
    setIsProcessing(true);

    const remainingSlots = Math.max(0, MAX_GALLERY_ITEMS - images.length);
    if (remainingSlots === 0) {
      setError(`Maksimal ${MAX_GALLERY_ITEMS} foto galeri per produk agar sinkronisasi database live tetap cepat.`);
      setIsProcessing(false);
      return;
    }

    const newImageUrls: string[] = [];

    for (let i = 0; i < files.length && newImageUrls.length < remainingSlots; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      try {
        const compressed = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
              const maxDimension = 800;
              let { width, height } = img;
              if (width > maxDimension || height > maxDimension) {
                if (width > height) {
                  height = Math.round((height * maxDimension) / width);
                  width = maxDimension;
                } else {
                  width = Math.round((width * maxDimension) / height);
                  height = maxDimension;
                }
              }
              const canvas = document.createElement('canvas');
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                reject(new Error('Gagal memproses canvas'));
                return;
              }
              ctx.drawImage(img, 0, 0, width, height);
              let out = canvas.toDataURL('image/jpeg', 0.72);
              if (out.length > MAX_GALLERY_ITEM_DATA_URI) {
                out = canvas.toDataURL('image/jpeg', 0.54);
              }
              if (out.length > MAX_GALLERY_ITEM_DATA_URI) {
                reject(new Error('Gambar terlalu besar setelah kompresi'));
                return;
              }
              resolve(out);
            };
            img.onerror = () => reject(new Error('Gagal memuat gambar'));
            img.src = e.target?.result as string;
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        newImageUrls.push(compressed);
      } catch {
        setError('Sebagian gambar terlalu besar atau gagal diproses.');
      }
    }

    if (files.length > remainingSlots) {
      setError(`Hanya ${remainingSlots} foto ditambahkan (batas maksimal ${MAX_GALLERY_ITEMS} foto per produk).`);
    }

    if (newImageUrls.length > 0) {
      onChange([...images, ...newImageUrls]);
    }
    setIsProcessing(false);
  };

  const handleRemove = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleSetPrimary = (index: number) => {
    if (index === 0) return;
    const selected = images[index];
    const rest = images.filter((_, i) => i !== index);
    onChange([selected, ...rest]);
  };

  return (
    <div className="space-y-2 text-xs">
      <div className="flex items-center justify-between">
        <label className="font-semibold text-neutral-300">
          {label} ({images.length} foto)
        </label>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer transition-colors"
        >
          {isProcessing ? (
            <RefreshCw className="w-3 h-3 animate-spin" />
          ) : (
            <Plus className="w-3 h-3" />
          )}
          <span>Tambah Foto Galeri</span>
        </button>
      </div>

      {helperText && (
        <p className="text-[11px] text-neutral-400">
          {helperText}
        </p>
      )}

      {error && (
        <div className="flex items-center gap-1.5 p-2 bg-rose-950/60 border border-rose-900 text-rose-300 rounded-xl text-[11px]">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid of gallery images */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-neutral-950 rounded-2xl border border-neutral-800">
        {images.map((imgUrl, idx) => (
          <div key={idx} className="relative group bg-neutral-900 rounded-xl overflow-hidden border border-neutral-800 aspect-video">
            <img
              src={imgUrl}
              alt={`Galeri ${idx + 1}`}
              className="w-full h-full object-cover"
            />
            {idx === 0 && (
              <span className="absolute top-1.5 left-1.5 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                Utama
              </span>
            )}
            <div className="absolute inset-0 bg-neutral-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
              {idx !== 0 && (
                <button
                  type="button"
                  onClick={() => handleSetPrimary(idx)}
                  className="p-1.5 bg-neutral-800 hover:bg-emerald-600 text-white rounded-lg transition-colors"
                  title="Jadikan Foto Utama"
                >
                  <Star className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-1.5 bg-rose-950 hover:bg-rose-600 text-rose-200 hover:text-white rounded-lg transition-colors"
                title="Hapus Foto"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {/* Empty add card */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border border-dashed border-neutral-800 hover:border-emerald-500/60 rounded-xl aspect-video flex flex-col items-center justify-center p-3 text-center cursor-pointer transition-colors bg-neutral-900/30 hover:bg-neutral-900/80"
        >
          <Upload className="w-4 h-4 text-neutral-400 group-hover:text-emerald-400 mb-1" />
          <span className="text-[10px] text-neutral-400 font-semibold">Upload Foto</span>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png, image/jpeg, image/webp"
        onChange={(e) => {
          if (e.target.files) handleFiles(e.target.files);
        }}
        className="hidden"
      />
    </div>
  );
};
