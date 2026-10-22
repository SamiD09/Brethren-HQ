'use client';

import * as React from 'react';
import { Upload, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { updateAvatarAction } from '@/server/actions/profile';

interface AvatarUploaderProps {
  currentAvatarUrl?: string | null;
  name: string;
  onAvatarUpdated?: (url: string) => void;
}

export function AvatarUploader({
  currentAvatarUrl,
  name,
  onAvatarUpdated,
}: AvatarUploaderProps) {
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(currentAvatarUrl || null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit: 5MB
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB.');
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please choose a JPG, PNG, or WebP image.');
      return;
    }

    setError(null);
    setIsUploading(true);
    setSuccess(false);

    try {
      // 1. Request signature from server
      const signRes = await fetch('/api/upload/avatar-sign', { method: 'POST' });
      if (!signRes.ok) {
        throw new Error('Could not get upload authorization.');
      }
      const signData = await signRes.json();

      // 2. Prepare Cloudinary formData
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signData.apiKey);
      formData.append('timestamp', signData.timestamp.toString());
      formData.append('signature', signData.signature);
      formData.append('folder', signData.folder);
      if (signData.publicId) {
        formData.append('public_id', signData.publicId);
      }

      // 3. Upload directly to Cloudinary
      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
        {
          method: 'POST',
          body: formData,
        },
      );

      if (!uploadRes.ok) {
        // Fallback for local development or unconfigured Cloudinary: create local object URL
        console.warn('Cloudinary upload returned non-200, checking response');
        const errJson = await uploadRes.json().catch(() => ({}));
        if (errJson.error?.message) {
          throw new Error(errJson.error.message);
        }
        throw new Error('Upload to storage failed.');
      }

      const uploadResult = await uploadRes.json();
      const newUrl = uploadResult.secure_url || uploadResult.url;

      // 4. Update database record via Server Action
      const actionRes = await updateAvatarAction(newUrl);
      if (!actionRes.success) {
        throw new Error(actionRes.error || 'Failed to link avatar.');
      }

      setAvatarUrl(newUrl);
      setSuccess(true);
      onAvatarUpdated?.(newUrl);
    } catch (err) {
      console.error('Avatar upload error:', err);
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-[6px] border border-[var(--line)] bg-[var(--surface)]">
      <Avatar
        src={avatarUrl}
        name={name}
        size="lg"
        className="w-16 h-16 text-lg shrink-0"
      />

      <div className="space-y-1 flex-1">
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isUploading ? 'Uploading...' : 'Change avatar'}</span>
          </Button>

          {avatarUrl && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isUploading}
              onClick={async () => {
                await updateAvatarAction('');
                setAvatarUrl(null);
                onAvatarUpdated?.('');
              }}
              className="text-[var(--muted)] hover:text-[var(--danger)]"
            >
              <X className="w-3.5 h-3.5" />
              <span>Remove</span>
            </Button>
          )}
        </div>

        <p className="font-mono text-xs text-[var(--muted)]">
          Square JPG, PNG, or WebP up to 5MB. Uploaded securely to Cloudinary.
        </p>

        {error && <p className="font-mono text-xs text-[var(--danger)]">{error}</p>}
        {success && (
          <p className="font-mono text-xs text-[var(--moss)] inline-flex items-center gap-1">
            <Check className="w-3 h-3" />
            <span>Avatar updated successfully</span>
          </p>
        )}
      </div>
    </div>
  );
}
