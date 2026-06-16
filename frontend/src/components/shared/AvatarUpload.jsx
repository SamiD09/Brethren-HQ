import { useState, useRef } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import api from '../../services/api';

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export default function AvatarUpload({ currentUrl, onUpload, onError }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentUrl);
  const [fileName, setFileName] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!ALLOWED.includes(file.type)) {
      onError('Please upload a JPG, PNG, or WebP image');
      return;
    }
    if (file.size > MAX_SIZE) {
      onError('File size must be less than 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
    setFileName(file.name);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('avatar', file);
      const res = await api.post('/upload/avatar/', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.url) onUpload(res.data.url);
    } catch (err) {
      onError(err.response?.data?.detail || 'Upload failed');
      setPreview(currentUrl);
      setFileName('');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-3">Profile Picture</label>
      {preview && (
        <div className="mb-4 w-24 h-24 rounded-full overflow-hidden border-2 border-white/10">
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
        </div>
      )}
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/50 ${
          dragOver ? 'border-brand-500/50 bg-brand-500/5' : 'border-white/10 hover:border-brand-500/30'
        }`}
      >
        <div className="flex flex-col items-center gap-2">
          {uploading ? (
            <>
              <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
              <span className="text-sm text-slate-400">Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="w-6 h-6 text-slate-500" />
              <span className="text-sm text-slate-400">Drag & drop, or <span className="text-brand-400 font-medium">click to select</span></span>
              <span className="text-xs text-slate-600">JPG, PNG, or WebP &bull; Max 5MB</span>
            </>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} className="hidden" />
      </div>
      {fileName && <p className="mt-2 text-xs text-slate-500">Selected: {fileName}</p>}
    </div>
  );
}
