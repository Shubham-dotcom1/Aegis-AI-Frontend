import React from 'react';
import { Search, Plus, LayoutList, Columns3, Calendar as CalendarIcon } from 'lucide-react';

/**
 * Reusable Odoo-style Control Panel shown at the top of module views:
 * Left: Primary "+ New" action + Title/Record count
 * Center: Search bar with filter chips
 * Right: View mode switcher (List | Kanban | Calendar) & extra actions
 */
export default function ControlPanel({
  title,
  subtitle,
  primaryActionLabel = 'New',
  onPrimaryAction,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  activeFilter,
  onFilterChange,
  viewMode,
  onViewModeChange,
  availableViews = [],
  rightActions,
}) {
  const viewIcons = {
    list: { icon: LayoutList, label: 'List' },
    kanban: { icon: Columns3, label: 'Kanban' },
    calendar: { icon: CalendarIcon, label: 'Calendar' },
  };

  return (
    <div className="bg-white border-b border-[#E2E0D0] px-6 py-3.5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: + New button + Title */}
        <div className="flex items-center gap-3">
          {onPrimaryAction && (
            <button
              onClick={onPrimaryAction}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{primaryActionLabel}</span>
            </button>
          )}
          <div>
            <h1 className="text-sm font-extrabold text-[#111111] leading-tight tracking-tight">{title}</h1>
            {subtitle && <p className="text-[11px] text-[#6E6C64]">{subtitle}</p>}
          </div>
        </div>

        {/* Center/Right: Search + View Switcher + Extra Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {typeof onSearchChange === 'function' && (
            <div className="relative w-56 sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#6E6C64] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F6F5EC] border border-[#E2E0D0] rounded-full text-[#111111] placeholder-[#7B7970] focus:outline-none focus:bg-white focus:border-[#0B0B0B] transition-colors"
              />
            </div>
          )}

          {rightActions}

          {availableViews.length > 0 && onViewModeChange && (
            <div className="inline-flex items-center bg-[#F6F5EC] p-0.5 rounded-full border border-[#E2E0D0]">
              {availableViews.map((mode) => {
                const cfg = viewIcons[mode];
                if (!cfg) return null;
                const Icon = cfg.icon;
                const active = viewMode === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => onViewModeChange(mode)}
                    title={cfg.label}
                    className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B0B0B] text-[#FAD337] shadow-2xs'
                        : 'text-[#6E6C64] hover:text-[#0B0B0B]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Filter Chips Row */}
      {filters.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {filters.map((f) => {
            const val = typeof f === 'string' ? f : f.value;
            const label = typeof f === 'string' ? f : f.label;
            const active = activeFilter === val;
            return (
              <button
                key={val}
                onClick={() => onFilterChange(val)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FAD337] text-[#0B0B0B] border border-[#0B0B0B]'
                    : 'bg-[#F6F5EC] text-[#54524B] border border-[#E2E0D0] hover:border-[#0B0B0B] hover:text-[#0B0B0B]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
