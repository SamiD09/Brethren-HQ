import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function SkillsInput({ value, onChange }) {
  const [input, setInput] = useState('');
  const [tags, setTags] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    setTags(value ? value.split(',').map((s) => s.trim()).filter(Boolean) : []);
  }, [value]);

  const updateTags = (newTags) => {
    setTags(newTags);
    onChange(newTags.join(', '));
  };

  const addTag = () => {
    const trimmed = input.trim();
    if (trimmed && !tags.includes(trimmed)) {
      updateTags([...tags, trimmed]);
    }
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === ',' || e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
    if (e.key === 'Backspace' && !input && tags.length > 0) {
      updateTags(tags.slice(0, -1));
    }
  };

  const removeTag = (index) => {
    updateTags(tags.filter((_, i) => i !== index));
  };

  return (
    <div
      className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-3 py-2 focus-within:border-brand-500/50 transition-colors cursor-text min-h-[42px] flex flex-wrap items-center gap-1.5"
      onClick={() => inputRef.current?.focus()}
    >
      {tags.map((tag, i) => (
        <span key={i} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-brand-500/15 border border-brand-500/25 text-brand-300 text-sm">
          {tag}
          <button type="button" onClick={() => removeTag(i)} aria-label="Remove skill" className="hover:text-brand-100 transition-colors">
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => { if (input.trim()) addTag(); }}
        className="flex-1 bg-transparent border-none outline-none text-white text-sm placeholder-slate-500 min-w-[80px] py-0.5"
        placeholder={tags.length === 0 ? 'e.g. React, Django, Design' : 'Add a skill...'}
      />
    </div>
  );
}
