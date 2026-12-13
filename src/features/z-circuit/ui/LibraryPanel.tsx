import React, { useMemo, useState } from 'react';
import { Search, Plus, Star } from 'lucide-react';
import { CATEGORIES, COMPONENT_DEFINITIONS } from '../core/registry';
import { CategoryId, ComponentDefinition } from '../core/types';
import { ComponentThumbnail } from './ComponentArtwork';

interface LibraryPanelProps {
  isEditMode: boolean;
  onAddComponent: (defId: string) => void;
}

export const LibraryPanel: React.FC<LibraryPanelProps> = ({ isEditMode, onAddComponent }) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all' | 'favorites'>('all');
  const [favorites, setFavorites] = useState<string[]>([
    'arduino-uno',
    'resistor',
    'led',
    'pushbutton',
    'potentiometer',
  ]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPONENT_DEFINITIONS.filter((def) => {
      if (activeCategory === 'favorites' && !favorites.includes(def.id)) return false;
      if (activeCategory !== 'all' && activeCategory !== 'favorites' && def.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        def.displayName.toLowerCase().includes(q) ||
        def.tags.some((t) => t.toLowerCase().includes(q)) ||
        def.description.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory, favorites]);

  const handleDragStart = (def: ComponentDefinition, e: React.DragEvent) => {
    if (!isEditMode) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('application/x-zrobo-part', def.id);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 select-none">
      {/* Header & Search */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Components
          </h2>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {filtered.length} parts
          </span>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search LED, Uno, resistor..."
            className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400 transition-colors"
          />
        </div>

        {/* Category Filter Dropdown / Tabs */}
        <select
          aria-label="Filter components by category"
          value={activeCategory}
          onChange={(e) => setActiveCategory(e.target.value as CategoryId | 'all' | 'favorites')}
          className="w-full px-2.5 py-1.5 text-xs rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
        >
          <option value="all">All Categories</option>
          <option value="favorites">Favorites ({favorites.length})</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Component Grid (Tinkercad-style 2-column visual part cards) */}
      <div className="flex-1 overflow-y-auto p-2.5">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No matching parts found.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {filtered.map((def) => {
              const isFav = favorites.includes(def.id);
              return (
                <div
                  key={def.id}
                  draggable={isEditMode}
                  onDragStart={(e) => handleDragStart(def, e)}
                  onClick={() => {
                    if (isEditMode) onAddComponent(def.id);
                  }}
                  role="button"
                  tabIndex={isEditMode ? 0 : -1}
                  aria-disabled={!isEditMode}
                  onKeyDown={(e) => {
                    if (isEditMode && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onAddComponent(def.id);
                    }
                  }}
                  title={
                    isEditMode
                      ? `${def.displayName} — Drag onto canvas or click to place`
                      : 'Viewer mode — click EDIT in top bar to add components'
                  }
                  className={`group relative flex flex-col p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 transition-colors text-left focus-visible:outline-2 focus-visible:outline-sky-500 ${
                    isEditMode
                      ? 'hover:border-sky-500/70 dark:hover:border-sky-400/70 hover:bg-white dark:hover:bg-slate-900 cursor-grab active:cursor-grabbing'
                      : 'opacity-65 cursor-not-allowed'
                  }`}
                >
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(def.id, e)}
                    aria-label={isFav ? `Remove ${def.displayName} from favorites` : `Favorite ${def.displayName}`}
                    className={`absolute top-1.5 right-1.5 p-1 rounded opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer ${
                      isFav
                        ? 'opacity-100 text-amber-500'
                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                    }`}
                  >
                    <Star className="w-3 h-3" fill={isFav ? 'currentColor' : 'none'} />
                  </button>

                  <div className="h-12 w-full flex items-center justify-center p-1 mb-1.5">
                    <ComponentThumbnail def={def} />
                  </div>

                  <div className="text-[11px] font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate">
                    {def.displayName}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {def.fidelityLabel}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer helper tip */}
      <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
        <Plus className="w-3.5 h-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
        <span className="truncate">
          {isEditMode
            ? 'Drag parts to breadboard or click to add'
            : 'Viewer mode — click EDIT to build'}
        </span>
      </div>
    </aside>
  );
};
