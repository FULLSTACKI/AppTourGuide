import React, { useRef } from 'react';
import { MagnifyingGlassIcon, XMarkIcon, MicrophoneIcon } from '@heroicons/react/24/outline';
import type { SearchBarProps } from './explorationMap.types';

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onSearch,
  onClear,
  onVoiceSearch,
  placeholder = 'Tìm quán hoặc món ngon...',
  isLoading = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') onSearch(value);
  };

  return (
    <div className="flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-lg">
      {/* Search icon – blue */}
      <button
        type="button"
        onClick={() => onSearch(value)}
        className="flex shrink-0 items-center justify-center text-blue-500 transition active:scale-90"
        aria-label="Search"
      >
        <MagnifyingGlassIcon className="h-5 w-5" />
      </button>

      {/* Text input */}
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-sm leading-snug text-gray-700 placeholder-gray-400 outline-none"
      />

      {/* Loading spinner (replaces mic when loading) */}
      {isLoading ? (
        <svg
          className="h-5 w-5 shrink-0 animate-spin text-orange-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      ) : value.length > 0 ? (
        /* Clear button when there's text */
        <button
          type="button"
          onClick={() => { onClear(); inputRef.current?.focus(); }}
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-500 transition hover:bg-gray-300 active:scale-95"
          aria-label="Clear search"
        >
          <XMarkIcon className="h-3 w-3" />
        </button>
      ) : (
        /* Microphone icon – orange */
        <button
          type="button"
          onClick={onVoiceSearch}
          className="flex shrink-0 items-center justify-center text-orange-500 transition active:scale-90"
          aria-label="Voice search"
        >
          <MicrophoneIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
