import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Link as LinkIcon, 
  Trash2, 
  RefreshCw, 
  Check, 
  AlertCircle,
  Eye,
  Sparkles
} from 'lucide-react';

interface PresetOption {
  label: string;
  url: string;
}

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
  recommendedSize?: string;
  aspectRatio?: 'video' | 'square' | 'portrait' | 'avatar' | 'banner';
  presets?: PresetOption[];
  required?: boolean;
}

const MAX_FIRESTORE_DATA_URI_LENGTH = 420000;

// Helper to resize and compress image using HTML5 Canvas so it stays within Firestore 450KB field limits
const compressImageFile = (file: File, maxDimension = 850, quality = 0.76): Promise<string> => {
  return new Promise((resolve, reject) => {
    // If it's SVG, read as data URL and verify size limit
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => {
        const res = reader.result as string;
        if (res.length > MAX_FIRESTORE_DATA_URI_LENGTH) {
          reject(new Error('File SVG terlalu besar untuk database live (maks. ~300KB). Gunakan SVG lebih ringkas atau Tautan URL.'));
          return;
        }
        resolve(res);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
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
          reject(new Error('Browser tidak mendukung kompresi gambar Canvas.'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const preferredType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        let compressedDataUrl = canvas.toDataURL(preferredType, quality);

        // If PNG is too large for Firestore, fall back to compressed JPEG
        if (compressedDataUrl.length > 350000) {
          compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (compressedDataUrl.length > MAX_FIRESTORE_DATA_URI_LENGTH) {
          compressedDataUrl = canvas.toDataURL('image/jpeg', 0.6);
        }
        if (compressedDataUrl.length > MAX_FIRESTORE_DATA_URI_LENGTH) {
          reject(
            new Error(
              'Ukuran gambar setelah kompresi melebihi batas 420KB untuk database live. Gunakan gambar lebih kecil atau Tautan URL.'
            )
          );
          return;
        }

        resolve(compressedDataUrl);
      };
      img.onerror = () => reject(new Error('Gagal memuat berkas gambar.'));
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  helperText,
  recommendedSize,
  aspectRatio = 'video',
  presets = [],
  required = false
}) => {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState(value);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync internal URL state when external value changes
  React.useEffect(() => {
    setUrlInput(value);
  }, [value]);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Berkas harus berupa gambar (JPG, PNG, WEBP, atau SVG).');
      return;
    }

    // Limit original file size to 10MB
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Ukuran berkas asli maksimal 10MB.');
      return;
    }

    try {
      setIsProcessing(true);
      setUploadError(null);
      const compressed = await compressImageFile(file);
      onChange(compressed);
    } catch (err: any) {
      setUploadError(err.message || 'Gagal memproses gambar.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleUrlApply = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^(https?:\/\/|\/images\/)/i.test(trimmed)) {
      setUploadError('Tautan URL harus diawali https://, http://, atau /images/.');
      return;
    }
    onChange(trimmed);
    setUploadError(null);
  };

  const handleClear = () => {
    onChange('');
    setUrlInput('');
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Aspect ratio styling
  const aspectClass = {
    video: 'aspect-video w-full max-w-sm',
    banner: 'aspect-16/9 w-full',
    square: 'aspect-square w-32 sm:w-40',
    portrait: 'aspect-3/4 w-32 sm:w-40',
    avatar: 'w-24 h-24 rounded-full'
  }[aspectRatio];

  const isDataUri = value && value.startsWith('data:image');

  return (
    <div className="space-y-2 text-xs">
      {/* Top Header Label */}
      <div className="flex flex-wrap items-center justify-between gap-1">
        <label className="font-semibold text-neutral-300 flex items-center gap-1.5">
          <span>{label}</span>
          {required && <span className="text-rose-400">*</span>}
        </label>

        {/* Input Mode Switcher */}
        <div className="flex items-center gap-1 bg-neutral-950 p-0.5 rounded-lg border border-neutral-800">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2 py-0.5 rounded-md font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
              mode === 'upload'
                ? 'bg-neutral-800 text-emerald-400'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Upload className="w-3 h-3" />
            <span>Upload Berkas</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2 py-0.5 rounded-md font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
              mode === 'url'
                ? 'bg-neutral-800 text-emerald-400'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <LinkIcon className="w-3 h-3" />
            <span>Tautan URL</span>
          </button>
        </div>
      </div>

      {helperText && (
        <p className="text-[11px] text-neutral-400 leading-normal">
          {helperText} {recommendedSize && <span className="text-neutral-500">({recommendedSize})</span>}
        </p>
      )}

      {/* Main Upload / URL Box */}
      <div className="p-3.5 bg-neutral-950 rounded-2xl border border-neutral-800 space-y-3">
        
        {/* If image exists: preview card */}
        {value ? (
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-neutral-900/90 p-3 rounded-xl border border-neutral-800/80">
            {/* Visual Thumbnail */}
            <div className={`relative overflow-hidden bg-neutral-950 border border-neutral-700/60 shadow-inner shrink-0 ${aspectClass} ${aspectRatio === 'avatar' ? 'rounded-full' : 'rounded-xl'}`}>
              <img
                src={value}
                alt={label}
                onError={() => setUploadError('Gagal memuat pratinjau gambar. Periksa URL atau upload ulang.')}
                className="w-full h-full object-cover object-center"
              />
              <button
                type="button"
                onClick={() => setIsPreviewOpen(true)}
                className="absolute inset-0 bg-neutral-950/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                title="Perbesar gambar"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>

            {/* Info & Action Controls */}
            <div className="flex-1 min-w-0 space-y-2 text-left w-full sm:w-auto">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                  <Check className="w-3.5 h-3.5" />
                  <span>Gambar Terpasang & Aktif</span>
                </div>
                <div className="text-[10px] text-neutral-400 font-mono truncate max-w-xs">
                  {isDataUri ? 'Base64 Local Image (Terkompresi Cepat)' : value}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white rounded-lg font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-3 h-3 text-emerald-400" />
                  <span>Ganti Gambar</span>
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  className="px-2.5 py-1.5 bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 rounded-lg font-semibold flex items-center gap-1 cursor-pointer transition-colors border border-rose-900/50"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Empty State / Dropzone */
          <div>
            {mode === 'upload' ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-6 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-950/20'
                    : 'border-neutral-800 hover:border-neutral-700 bg-neutral-900/40 hover:bg-neutral-900/70'
                }`}
              >
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-neutral-800 text-emerald-400 flex items-center justify-center shadow-inner">
                    {isProcessing ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : (
                      <Upload className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <span className="font-bold text-white hover:text-emerald-400">
                      Klik untuk pilih gambar
                    </span>
                    <span className="text-neutral-400"> atau tarik & lepas (drag-and-drop) ke sini</span>
                  </div>
                  <p className="text-[10px] text-neutral-500">
                    Mendukung JPG, PNG, WEBP, SVG hingga 10MB (otomatis dioptimalkan)
                  </p>
                </div>
              </div>
            ) : (
              /* URL Input Field */
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://domain-anda.com/gambar.jpg"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    className="flex-1 px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-white font-mono text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={handleUrlApply}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors shrink-0 cursor-pointer"
                  >
                    Terapkan
                  </button>
                </div>
                <p className="text-[10px] text-neutral-500">
                  Tempelkan tautan gambar langsung dari Google Drive, Unsplash, atau hosting Anda.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png, image/jpeg, image/webp, image/svg+xml, image/gif"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Error message */}
        {uploadError && (
          <div className="flex items-center gap-1.5 p-2 bg-rose-950/60 border border-rose-900 text-rose-300 rounded-xl text-[11px]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Presets Quick Picker */}
        {presets && presets.length > 0 && (
          <div className="pt-2 border-t border-neutral-900">
            <div className="text-[10px] font-mono text-neutral-500 mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span>Gunakan Gambar Preset Pilihan:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onChange(preset.url);
                    setUrlInput(preset.url);
                    setUploadError(null);
                  }}
                  className={`text-[10px] px-2 py-1 rounded-lg border transition-colors cursor-pointer ${
                    value === preset.url
                      ? 'bg-emerald-950 border-emerald-500/50 text-emerald-300 font-bold'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Fullscreen Preview Modal */}
      {isPreviewOpen && value && (
        <div
          onClick={() => setIsPreviewOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/90 backdrop-blur-xs cursor-pointer"
        >
          <div className="relative max-w-3xl max-h-[85vh] p-2 bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl">
            <img
              src={value}
              alt="Pratinjau Penuh"
              className="max-h-[80vh] w-auto object-contain rounded-xl"
            />
            <div className="absolute top-4 right-4 bg-neutral-950/80 text-white text-xs px-2.5 py-1 rounded-lg">
              Klik di mana saja untuk menutup
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
