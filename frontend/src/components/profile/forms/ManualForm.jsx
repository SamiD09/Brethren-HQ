import { FileText } from 'lucide-react';
import BaseForm from './BaseForm';

export default function ManualForm({ form, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange, thumbnailPreview, onThumbnailChange, thumbnailUploading }) {
  return (
    <BaseForm form={form} onChange={onChange} onSubmit={onSubmit} submitting={submitting}
      onBack={onBack} onCancel={onCancel} customType={customType} onCustomTypeChange={onCustomTypeChange}
      thumbnailPreview={thumbnailPreview} onThumbnailChange={onThumbnailChange} thumbnailUploading={thumbnailUploading}>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-surface-800 flex items-center justify-center text-slate-400">
          <FileText className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-medium text-white">Manual Project</p>
          <p className="text-xs text-slate-500">Enter your project details</p>
        </div>
      </div>
    </BaseForm>
  );
}
