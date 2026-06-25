'use client';

import { useState, useRef, useEffect, useId, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDownIcon, CheckIcon } from '@/components/icons';

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterComboboxProps {
  /** Currently selected value */
  value: string;
  /** Called when user selects an option */
  onValueChange: (value: string) => void;
  /** All selectable options (do NOT include the "all" option — it's added automatically) */
  options: FilterOption[];
  /** Label shown when value === 'all' */
  allLabel?: string;
  /** Extra className on the trigger input */
  className?: string;
}

export function FilterCombobox({
  value,
  onValueChange,
  options,
  allLabel = 'All',
  className,
}: FilterComboboxProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();

  const allOptions: FilterOption[] = [
    { value: 'all', label: allLabel },
    ...options,
  ];

  const filtered = allOptions.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  );

  const selectedLabel =
    allOptions.find((o) => o.value === value)?.label ?? allLabel;

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeDropdown();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Scroll focused item into view
  useEffect(() => {
    if (!listRef.current) return;
    const item = listRef.current.children[focusedIndex] as HTMLElement | undefined;
    item?.scrollIntoView({ block: 'nearest' });
  }, [focusedIndex]);

  const openDropdown = () => {
    setSearch('');
    setFocusedIndex(0);
    setOpen(true);
  };

  const closeDropdown = () => {
    setOpen(false);
    setSearch('');
  };

  const select = useCallback(
    (opt: FilterOption) => {
      onValueChange(opt.value);
      closeDropdown();
      inputRef.current?.blur();
    },
    [onValueChange]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        e.preventDefault();
        openDropdown();
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        closeDropdown();
        break;
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex((i) => Math.min(i + 1, filtered.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex((i) => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (filtered[focusedIndex]) select(filtered[focusedIndex]);
        break;
      case 'Tab':
        closeDropdown();
        break;
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Unified trigger + search input */}
      <div
        className={cn(
          'flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 transition-colors',
          open && "border-indigo-650 ring-3 ring-indigo-650/20",
          !open && value !== 'all' && 'border-indigo-300 bg-indigo-50/50',
          className
        )}
      >
        <input
          ref={inputRef}
          id={`${id}-input`}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-autocomplete="list"
          type="text"
          value={open ? search : ''}
          placeholder={selectedLabel}
          onChange={(e) => {
            setSearch(e.target.value);
            setFocusedIndex(0);
            if (!open) setOpen(true);
          }}
          onFocus={openDropdown}
          onKeyDown={handleKeyDown}
          className={cn(
            'flex-1 min-w-0 bg-transparent text-sm outline-none cursor-pointer',
            open ? 'text-slate-800 placeholder-slate-400' : (
              value !== 'all'
                ? 'font-bold text-indigo-700 placeholder-indigo-700'
                : 'text-slate-700 placeholder-slate-700'
            )
          )}
        />
        <ChevronDownIcon
          onClick={() => open ? closeDropdown() : inputRef.current?.focus()}
          className={cn(
            'w-4 h-4 flex-shrink-0 text-slate-400 transition-transform duration-200 cursor-pointer',
            open && 'rotate-180'
          )}
        />
      </div>

      {/* Dropdown list */}
      {open && (
        <ul
          ref={listRef}
          id={`${id}-listbox`}
          role="listbox"
          aria-label="Filter options"
          className="absolute left-0 top-[calc(100%+6px)] z-50 w-full min-w-44 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg shadow-slate-200/60 animate-in fade-in-0 zoom-in-95 duration-100"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-5 text-center text-xs text-slate-400 select-none">
              No results found
            </li>
          ) : (
            filtered.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isFocused = idx === focusedIndex;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => e.preventDefault()} // prevent input blur before click
                  onClick={() => select(opt)}
                  onMouseEnter={() => setFocusedIndex(idx)}
                  className={cn(
                    'flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm select-none transition-colors',
                    isFocused && 'bg-slate-100 text-slate-900',
                    isSelected && !isFocused && 'bg-indigo-50 text-indigo-700',
                    !isFocused && !isSelected && 'text-slate-700 hover:bg-slate-50'
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <CheckIcon className="w-3.5 h-3.5 flex-shrink-0 text-indigo-600" />
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
