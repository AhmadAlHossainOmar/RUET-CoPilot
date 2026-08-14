import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  AlertCircle,
  AlertTriangle,
  BookmarkCheck,
  RotateCw,
  Sparkles,
  Search,
  Filter,
  FileText,
  HelpCircle,
  GraduationCap,
  FlaskConical,
  CheckCircle2,
  Layers,
  ChevronRight,
  Info,
} from 'lucide-react';
import { DeadlineItem, DeadlineType, CourseMaterial } from '../types';

interface DeadlinesTabProps {
  deadlines: DeadlineItem[];
  materials: CourseMaterial[];
  isLoading: boolean;
  error: string | null;
  onRefreshDeadlines: () => void;
  onSelectSlideReference?: (slideNum: number, courseCode?: string) => void;
}

export type TimelineCategory = 'overdue' | 'next7days' | 'later' | 'undated';

export const DeadlinesTab: React.FC<DeadlinesTabProps> = ({
  deadlines,
  materials,
  isLoading,
  error,
  onRefreshDeadlines,
  onSelectSlideReference,
}) => {
  const [selectedType, setSelectedType] = useState<'all' | DeadlineType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | TimelineCategory>('all');

  // Compute category and date diff for each item
  const categorizedDeadlines = useMemo(() => {
    const today = new Date();
    // Reset hours to start of day for clean date comparisons
    today.setHours(0, 0, 0, 0);

    const sevenDaysFromNow = new Date(today);
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    sevenDaysFromNow.setHours(23, 59, 59, 999);

    return deadlines.map((item) => {
      if (!item.dueDate) {
        return {
          ...item,
          category: 'undated' as TimelineCategory,
          daysDiff: null,
          formattedDate: 'No date specified in material',
          relativeLabel: 'Undated',
        };
      }

      const due = new Date(item.dueDate);
      due.setHours(0, 0, 0, 0);

      const diffTime = due.getTime() - today.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      let category: TimelineCategory;
      let relativeLabel = '';

      if (diffDays < 0) {
        category = 'overdue';
        relativeLabel = `${Math.abs(diffDays)} day${Math.abs(diffDays) === 1 ? '' : 's'} overdue`;
      } else if (diffDays <= 7) {
        category = 'next7days';
        relativeLabel = diffDays === 0 ? 'Due Today' : diffDays === 1 ? 'Due Tomorrow' : `In ${diffDays} days`;
      } else {
        category = 'later';
        relativeLabel = `In ${diffDays} days`;
      }

      // Format clean date string: "Aug 18, 2026"
      const formattedDate = due.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      return {
        ...item,
        category,
        daysDiff: diffDays,
        formattedDate,
        relativeLabel,
      };
    });
  }, [deadlines]);

  // Sort chronological: Overdue first (earliest to latest), then upcoming, then later, then undated
  const sortedAndFilteredDeadlines = useMemo(() => {
    let list = [...categorizedDeadlines];

    // Filter by type
    if (selectedType !== 'all') {
      list = list.filter((item) => item.type === selectedType);
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      list = list.filter((item) => item.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.courseCode && item.courseCode.toLowerCase().includes(q)) ||
          item.sourceCitation.toLowerCase().includes(q)
      );
    }

    // Sort: items with date first (ascending by dueDate), undated last
    return list.sort((a, b) => {
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (a.dueDate && !b.dueDate) return -1;
      if (!a.dueDate && b.dueDate) return 1;
      return 0;
    });
  }, [categorizedDeadlines, selectedType, selectedCategory, searchQuery]);

  // Metric counts
  const counts = useMemo(() => {
    const overdue = categorizedDeadlines.filter((d) => d.category === 'overdue').length;
    const next7days = categorizedDeadlines.filter((d) => d.category === 'next7days').length;
    const later = categorizedDeadlines.filter((d) => d.category === 'later' || d.category === 'undated').length;
    return { total: categorizedDeadlines.length, overdue, next7days, later };
  }, [categorizedDeadlines]);

  // Helper for Type Icons
  const getTypeIcon = (type: DeadlineType) => {
    switch (type) {
      case 'assignment':
        return <FileText className="w-3.5 h-3.5" />;
      case 'quiz':
        return <HelpCircle className="w-3.5 h-3.5" />;
      case 'exam':
        return <GraduationCap className="w-3.5 h-3.5" />;
      case 'lab':
        return <FlaskConical className="w-3.5 h-3.5" />;
      default:
        return <Calendar className="w-3.5 h-3.5" />;
    }
  };

  // Helper for Type Badge Colors
  const getTypeLabel = (type: DeadlineType) => {
    switch (type) {
      case 'assignment':
        return 'Assignment';
      case 'quiz':
        return 'Quiz / CT';
      case 'exam':
        return 'Exam';
      case 'lab':
        return 'Lab Report';
      default:
        return type;
    }
  };

  // Helper for Category Styling
  const getCategoryStyles = (category: TimelineCategory) => {
    switch (category) {
      case 'overdue':
        return {
          cardBorder: 'border-red-500/40 bg-red-950/20 hover:border-red-500/60',
          dot: 'bg-red-500 ring-4 ring-red-500/20',
          badge: 'bg-red-500/15 text-red-300 border-red-500/30',
          badgeText: 'Overdue',
          icon: <AlertCircle className="w-3.5 h-3.5 text-red-400" />,
          accentText: 'text-red-400',
        };
      case 'next7days':
        return {
          cardBorder: 'border-amber-500/40 bg-amber-950/15 hover:border-amber-500/60',
          dot: 'bg-amber-500 ring-4 ring-amber-500/20',
          badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
          badgeText: 'Next 7 Days',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />,
          accentText: 'text-amber-300',
        };
      case 'later':
        return {
          cardBorder: 'border-[#262626] bg-[#141414] hover:border-[#404040]',
          dot: 'bg-neutral-500 ring-4 ring-neutral-500/20',
          badge: 'bg-neutral-800 text-neutral-300 border-neutral-700',
          badgeText: 'Upcoming',
          icon: <Calendar className="w-3.5 h-3.5 text-neutral-400" />,
          accentText: 'text-neutral-400',
        };
      case 'undated':
      default:
        return {
          cardBorder: 'border-[#262626] bg-[#141414] hover:border-[#404040]',
          dot: 'bg-neutral-600 ring-4 ring-neutral-600/20',
          badge: 'bg-neutral-800 text-neutral-400 border-neutral-700',
          badgeText: 'Undated',
          icon: <Info className="w-3.5 h-3.5 text-neutral-400" />,
          accentText: 'text-neutral-500',
        };
    }
  };

  const parseSlideNum = (citation: string): number | null => {
    const match = citation.match(/Slide\s*(\d+)/i);
    return match ? parseInt(match[1], 10) : null;
  };

  return (
    <div className="space-y-5">
      {/* Top Banner & Control Card */}
      <div className="bg-[#0f0f0f] border border-[#262626] rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Academic Deadlines &amp; Timeline
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400">
                  Extracted directly from your course slides by Gemini 2.5 Flash Lite
                </p>
              </div>
            </div>
          </div>

          {/* Refresh / Re-scan button */}
          <button
            type="button"
            onClick={onRefreshDeadlines}
            disabled={isLoading || materials.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold transition-all shadow-md shadow-indigo-600/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0 active:scale-[0.98]"
          >
            {isLoading ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin text-white" />
                <span>Scanning Materials...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-indigo-200" />
                <span>Scan Deadlines</span>
              </>
            )}
          </button>
        </div>

        {/* Metric Counter Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-2">
          {/* Total */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
            }}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-neutral-800/80 border-neutral-600'
                : 'bg-[#141414] border-[#262626] hover:border-[#383838]'
            }`}
          >
            <div className="text-[11px] font-medium text-neutral-400">All Deadlines</div>
            <div className="text-xl sm:text-2xl font-bold text-white mt-0.5">{counts.total}</div>
          </button>

          {/* Overdue (Red) */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(selectedCategory === 'overdue' ? 'all' : 'overdue');
            }}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedCategory === 'overdue'
                ? 'bg-red-950/40 border-red-500/60 ring-1 ring-red-500/30'
                : 'bg-red-950/15 border-red-500/25 hover:border-red-500/40'
            }`}
          >
            <div className="text-[11px] font-medium text-red-300 flex items-center justify-between">
              <span>Overdue</span>
              <div className="w-2 h-2 rounded-full bg-red-500" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-red-400 mt-0.5">{counts.overdue}</div>
          </button>

          {/* Next 7 Days (Yellow/Amber) */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(selectedCategory === 'next7days' ? 'all' : 'next7days');
            }}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedCategory === 'next7days'
                ? 'bg-amber-950/40 border-amber-500/60 ring-1 ring-amber-500/30'
                : 'bg-amber-950/15 border-amber-500/25 hover:border-amber-500/40'
            }`}
          >
            <div className="text-[11px] font-medium text-amber-300 flex items-center justify-between">
              <span>Next 7 Days</span>
              <div className="w-2 h-2 rounded-full bg-amber-500" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-amber-400 mt-0.5">{counts.next7days}</div>
          </button>

          {/* Later / Scheduled (Gray) */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(selectedCategory === 'later' ? 'all' : 'later');
            }}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedCategory === 'later'
                ? 'bg-neutral-800/80 border-neutral-600'
                : 'bg-[#141414] border-[#262626] hover:border-[#383838]'
            }`}
          >
            <div className="text-[11px] font-medium text-neutral-400 flex items-center justify-between">
              <span>Later</span>
              <div className="w-2 h-2 rounded-full bg-neutral-500" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-neutral-300 mt-0.5">{counts.later}</div>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="pt-2 border-t border-[#262626] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Type filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedType('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedType === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[#1a1a1a] text-neutral-400 hover:text-white hover:bg-[#222222]'
              }`}
            >
              All Types
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('assignment')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedType === 'assignment'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[#1a1a1a] text-neutral-400 hover:text-white hover:bg-[#222222]'
              }`}
            >
              <FileText className="w-3 h-3" />
              <span>Assignments</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('quiz')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedType === 'quiz'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[#1a1a1a] text-neutral-400 hover:text-white hover:bg-[#222222]'
              }`}
            >
              <HelpCircle className="w-3 h-3" />
              <span>Quizzes / CT</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('lab')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedType === 'lab'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[#1a1a1a] text-neutral-400 hover:text-white hover:bg-[#222222]'
              }`}
            >
              <FlaskConical className="w-3 h-3" />
              <span>Lab Reports</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('exam')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedType === 'exam'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[#1a1a1a] text-neutral-400 hover:text-white hover:bg-[#222222]'
              }`}
            >
              <GraduationCap className="w-3 h-3" />
              <span>Exams</span>
            </button>
          </div>

          {/* Search box */}
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search deadlines..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#171717] border border-[#333333] rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-hidden focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Error alert if any */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Extraction Notice</p>
            <p className="text-xs text-red-300/80 mt-0.5">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRefreshDeadlines}
            className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-200 text-xs rounded-lg font-medium transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Timeline Section */}
      {sortedAndFilteredDeadlines.length === 0 ? (
        /* Empty State */
        <div className="bg-[#0f0f0f] border border-[#262626] rounded-2xl p-8 sm:p-12 text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div className="max-w-md">
            <h3 className="text-base font-semibold text-white">
              No deadlines found in your uploaded material yet.
            </h3>
            <p className="text-xs text-neutral-400 mt-1">
              Upload course syllabus, lecture slides, or exam schedules containing submission dates,
              then click &ldquo;Scan Deadlines&rdquo;.
            </p>
          </div>
          {materials.length > 0 && (
            <button
              type="button"
              onClick={onRefreshDeadlines}
              disabled={isLoading}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Scan Uploaded Materials</span>
            </button>
          )}
        </div>
      ) : (
        /* Timeline List */
        <div className="relative pl-6 sm:pl-8 space-y-4">
          {/* Vertical timeline continuous line */}
          <div className="absolute left-[11px] sm:left-[15px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-red-500 via-amber-500 to-neutral-700" />

          {sortedAndFilteredDeadlines.map((item, idx) => {
            const styles = getCategoryStyles(item.category);
            const slideNum = parseSlideNum(item.sourceCitation);

            return (
              <div key={item.id} className="relative group">
                {/* Timeline node dot */}
                <div
                  className={`absolute -left-[23px] sm:-left-[27px] top-5 w-3.5 h-3.5 rounded-full ${styles.dot} transition-transform group-hover:scale-125 z-10`}
                />

                {/* Timeline Card */}
                <div
                  className={`rounded-2xl border p-4 sm:p-5 transition-all shadow-md ${styles.cardBorder}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      {/* Top Badges Row */}
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        {/* Status Category Badge: Red (overdue) / Yellow (next 7 days) / Gray (later) */}
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${styles.badge}`}
                        >
                          {styles.icon}
                          <span>{styles.badgeText}</span>
                          {item.relativeLabel && (
                            <span className="opacity-80">· {item.relativeLabel}</span>
                          )}
                        </span>

                        {/* Deadline Type Badge */}
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#262626] border border-[#383838] text-[11px] font-medium text-neutral-300">
                          {getTypeIcon(item.type)}
                          <span>{getTypeLabel(item.type)}</span>
                        </span>

                        {/* Course Code */}
                        {item.courseCode && (
                          <span className="px-2 py-0.5 rounded-md bg-indigo-950/40 text-indigo-300 border border-indigo-500/20 text-[11px] font-bold">
                            {item.courseCode}
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h4 className="text-sm sm:text-base font-semibold text-white tracking-tight leading-snug">
                        {item.title}
                      </h4>

                      {/* Due Date Details */}
                      <div className="flex items-center gap-2 text-xs text-neutral-400 pt-0.5">
                        <Clock className="w-3.5 h-3.5 text-neutral-400" />
                        <span className={styles.accentText}>
                          Due Date: <strong className="font-semibold">{item.formattedDate}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Source Citation Chip */}
                    <div className="shrink-0 flex items-center sm:self-start">
                      <div
                        onClick={() => {
                          if (slideNum && onSelectSlideReference) {
                            onSelectSlideReference(slideNum, item.courseCode);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        title={`Verified from lecture material: ${item.sourceCitation}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#262626] hover:bg-[#333333] border border-[#404040] hover:border-indigo-400 text-xs font-bold text-indigo-300 uppercase tracking-tight transition-all cursor-pointer shadow-xs"
                      >
                        <BookmarkCheck className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{item.sourceCitation}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
