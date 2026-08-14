import React from 'react';
import { Layers, Menu, X, Sparkles } from 'lucide-react';

interface HeaderProps {
  materialsCount: number;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  isSampleData: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  materialsCount,
  mobileMenuOpen,
  onToggleMobileMenu,
  isSampleData,
}) => {
  return (
    <header className="h-14 sm:h-16 px-3 sm:px-6 flex items-center justify-between border-b border-[#262626] bg-[#0f0f0f] text-[#e5e5e5] shrink-0">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onToggleMobileMenu}
          className="min-[900px]:hidden p-2 -ml-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#1a1a1a] transition-colors cursor-pointer shrink-0"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-xs sm:text-sm text-white shadow-md shadow-indigo-600/30 shrink-0">
            R
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-base sm:text-xl font-bold tracking-tight text-white whitespace-nowrap">
                RUET <span className="text-indigo-500">CoPilot</span>
              </span>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider whitespace-nowrap">
                Engineering AI Study
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="hidden lg:flex items-center gap-2 text-xs text-neutral-400 bg-[#171717] px-3 py-1.5 rounded-lg border border-[#262626] whitespace-nowrap">
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          <span>
            <strong className="text-neutral-200">{materialsCount}</strong> material{materialsCount !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Sample data badge: shown ONLY when using sample data, hidden once user uploads their own PDF */}
        {isSampleData && (
          <div
            title="Currently viewing sample lecture slides for CSE 3101"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20 whitespace-nowrap"
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Sample data</span>
          </div>
        )}

        {/* Student Avatar */}
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#262626] border border-[#404040] flex items-center justify-center text-[11px] sm:text-xs font-semibold text-neutral-300 shrink-0">
          S.K
        </div>
      </div>
    </header>
  );
};

