import React from 'react';
import { Target, Sparkles, Clock, RotateCcw, AlertTriangle, ChevronRight, BookOpen, Flame, HelpCircle, AlertCircle } from 'lucide-react';
import { WeakTopic, CoachAnalysis, QuizAttempt } from '../types';
import { WeakTopicsSkeleton } from './SkeletonLoader';

interface WeakTopicsTabProps {
  weakTopics: WeakTopic[];
  quizAttempts: QuizAttempt[];
  coachAnalysis: CoachAnalysis | null;
  isLoadingCoach: boolean;
  error: string | null;
  onRefreshCoach: () => void;
  onTakeQuiz: () => void;
}

export const WeakTopicsTab: React.FC<WeakTopicsTabProps> = ({
  weakTopics,
  quizAttempts,
  coachAnalysis,
  isLoadingCoach,
  error,
  onRefreshCoach,
  onTakeQuiz,
}) => {
  // Determine color for accuracy bar strictly following rules:
  // Red <50%, Yellow <80% (50-79%), Green >=80%
  const getAccuracyTheme = (accuracy: number) => {
    if (accuracy < 50) {
      return {
        bar: 'bg-red-500',
        text: 'text-red-400',
        badge: 'bg-red-500/10 text-red-400 border-red-500/30',
        border: 'border-red-500/20',
        label: 'Critical Weakness (<50%)',
      };
    } else if (accuracy < 80) {
      return {
        bar: 'bg-amber-500',
        text: 'text-amber-400',
        badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
        border: 'border-amber-500/20',
        label: 'Moderate (50–79%)',
      };
    } else {
      return {
        bar: 'bg-green-500',
        text: 'text-green-400',
        badge: 'bg-green-500/10 text-green-300 border-green-500/30',
        border: 'border-green-500/20',
        label: 'Proficient (≥80%)',
      };
    }
  };

  // 1. Empty state: student hasn't taken a quiz yet
  const hasNoData = weakTopics.length === 0 && quizAttempts.length === 0;

  if (hasNoData) {
    return (
      <div className="max-w-xl mx-auto bg-[#171717] border border-[#262626] rounded-2xl p-6 sm:p-12 text-center space-y-5 shadow-2xl">
        <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto shadow-inner">
          <Target className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h3 className="text-base sm:text-lg font-bold text-white">
            No Quiz Attempts Recorded Yet
          </h3>
          <p className="text-xs text-neutral-400 leading-relaxed max-w-md mx-auto">
            Take your first quiz on the Quiz tab to generate your diagnostic Weak Topics analysis, discover root causes of tricky conceptual mistakes, and receive an actionable 60-minute study plan with slide citations.
          </p>
        </div>

        <div className="pt-2">
          <button
            onClick={onTakeQuiz}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Go to Quiz Tab</span>
            <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>

        <p className="text-[11px] text-neutral-500">
          Accuracy thresholds: <span className="text-red-400 font-semibold">&lt;50% Needs Review</span>, <span className="text-amber-400 font-semibold">50–79% Moderate</span>, <span className="text-green-400 font-semibold">≥80% Proficient</span>
        </p>
      </div>
    );
  }

  // Identify the two weakest topics for fallback or direct inspection
  const sortedWeak = [...weakTopics].sort((a, b) => a.accuracy - b.accuracy);
  const weakestTwo = sortedWeak.slice(0, 2);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Bar with Refresh AI Coach button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#171717] border border-[#262626]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <span>Academic Coach Diagnosis</span>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono border border-indigo-500/30">
                AI Powered
              </span>
            </h2>
            <p className="text-xs text-neutral-400">
              Personalized misconception diagnosis and tailored 60-minute roadmap
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRefreshCoach}
            disabled={isLoadingCoach}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-[#262626] hover:bg-[#333333] border border-[#404040] text-xs font-semibold text-neutral-200 hover:text-white transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isLoadingCoach ? 'animate-spin text-indigo-400' : ''}`} />
            <span>{isLoadingCoach ? 'Diagnosing...' : 'Re-analyze Weaknesses'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>We couldn't generate your coach diagnosis right now. Let's try again!</span>
          </div>
          <button
            onClick={onRefreshCoach}
            className="text-xs font-semibold px-3 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-200 cursor-pointer shrink-0"
          >
            Retry Analysis
          </button>
        </div>
      )}

      {/* When full coach is loading */}
      {isLoadingCoach ? (
        <WeakTopicsSkeleton />
      ) : (
        <>
          {/* 2. ROOT CAUSE CARD for the two weakest topics */}
          <div className="bg-[#171717] border border-[#262626] rounded-2xl p-5 sm:p-7 shadow-2xl relative overflow-hidden space-y-5">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
              <Flame className="w-40 h-40 text-red-500" />
            </div>

            <div className="flex items-center justify-between gap-4 pb-2 border-b border-[#262626]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center border border-red-500/20">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Root Cause Analysis: 2 Weakest Topics
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Conceptual gaps &amp; traps identified from your quiz mistakes
                  </p>
                </div>
              </div>
            </div>

            {coachAnalysis?.rootCauses && coachAnalysis.rootCauses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {coachAnalysis.rootCauses.slice(0, 2).map((rc, idx) => {
                  const theme = getAccuracyTheme(rc.accuracy);

                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl bg-[#141414] border ${theme.border} space-y-3 relative flex flex-col justify-between`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-red-400">
                              Weak Topic #{idx + 1}
                            </span>
                            <h4 className="text-sm font-bold text-white">
                              {rc.topic}
                            </h4>
                          </div>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded border ${theme.badge}`}>
                            {rc.accuracy}% Acc
                          </span>
                        </div>

                        <div className="space-y-1.5 text-xs text-neutral-300">
                          <div className="p-2.5 rounded-lg bg-[#1c1c1c] border border-[#2d2d2d] space-y-1">
                            <span className="text-[11px] font-semibold text-red-300 block">
                              Why you missed it:
                            </span>
                            <p className="text-neutral-300 leading-relaxed text-[11px]">
                              {rc.whyFailed}
                            </p>
                          </div>

                          <div className="p-2.5 rounded-lg bg-[#1c1c1c] border border-[#2d2d2d] space-y-1">
                            <span className="text-[11px] font-semibold text-amber-300 block">
                              Core Misconception:
                            </span>
                            <p className="text-neutral-300 leading-relaxed text-[11px]">
                              {rc.misconception}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#262626] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-neutral-400">Target Lecture Slide:</span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/30">
                          <BookOpen className="w-3 h-3 text-indigo-400" />
                          <span>{rc.suggestedSlideFix}</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {weakestTwo.map((topic, idx) => {
                  const theme = getAccuracyTheme(topic.accuracy);
                  return (
                    <div
                      key={topic.id}
                      className={`p-4 rounded-xl bg-[#141414] border ${theme.border} space-y-3`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-red-400">
                            Weak Topic #{idx + 1}
                          </span>
                          <h4 className="text-sm font-bold text-white">{topic.topicName}</h4>
                        </div>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded border ${theme.badge}`}>
                          {topic.accuracy}%
                        </span>
                      </div>

                      <p className="text-xs text-neutral-300 leading-relaxed">
                        Student accuracy is below mastery threshold. Focus on step-by-step algorithms and formula derivations in the referenced slides before the exam.
                      </p>

                      <div className="pt-2 border-t border-[#262626] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-neutral-400">Recommended Slide:</span>
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/30">
                          <BookOpen className="w-3 h-3 text-indigo-400" />
                          <span>{topic.recommendedReviewSlide || 'Slide 14 (OS Unit 3)'}</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. "NEXT 60 MINUTES" ORDERED STUDY PLAN WITH SLIDE RANGES */}
          <div className="bg-[#171717] border border-[#262626] rounded-2xl p-5 sm:p-7 shadow-2xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#262626]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <span>Next 60 Minutes: Actionable Study Roadmap</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-600/30 text-indigo-300 font-semibold border border-indigo-500/40">
                      60 min total
                    </span>
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Step-by-step prioritized tasks with exact slide ranges
                  </p>
                </div>
              </div>
            </div>

            {coachAnalysis?.next60MinPlan && coachAnalysis.next60MinPlan.length > 0 ? (
              <div className="space-y-3">
                {coachAnalysis.next60MinPlan.map((step) => (
                  <div
                    key={step.order}
                    className="p-4 rounded-xl bg-[#141414] border border-[#262626] hover:border-[#404040] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        {step.order}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-xs sm:text-sm font-bold text-white">
                            {step.title}
                          </h4>
                          {step.courseCode && (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-[#262626] text-neutral-400 border border-[#333]">
                              {step.courseCode}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-300 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 border-t sm:border-t-0 border-[#262626] pt-2 sm:pt-0">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 inline-flex items-center gap-1.5 whitespace-nowrap">
                        <Clock className="w-3 h-3 text-indigo-400" />
                        <span>{step.durationMinutes} min</span>
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-400">
                        <BookOpen className="w-3 h-3 text-neutral-400" />
                        <span className="text-neutral-200 font-semibold">{step.slideRange}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-[#141414] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-xs shrink-0">
                      1
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">
                        Master Thrashing Mechanics &amp; Working Set Formula
                      </h4>
                      <p className="text-xs text-neutral-300">
                        Read the definitions of Working Set Window W(t, Δ). Practice explaining why multiprogramming collapses CPU utilization.
                      </p>
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                      20 min
                    </span>
                    <span className="text-[11px] text-neutral-300">Slides 14–16 (OS Unit 3)</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#141414] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-xs shrink-0">
                      2
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">
                        Solve Belady's Anomaly &amp; FIFO vs LRU Derivations
                      </h4>
                      <p className="text-xs text-neutral-300">
                        Trace standard 3-frame vs 4-frame page reference string examples by hand. Verify stack inclusion property.
                      </p>
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                      25 min
                    </span>
                    <span className="text-[11px] text-neutral-300">Slides 11–13 (OS Unit 3)</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#141414] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-xs shrink-0">
                      3
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">
                        Formulas &amp; Rapid Knowledge Self-Check
                      </h4>
                      <p className="text-xs text-neutral-300">
                        Solve 2 numerical problems on Effective Memory Access Time (EMAT) with TLB hit ratios.
                      </p>
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                      15 min
                    </span>
                    <span className="text-[11px] text-neutral-300">Slides 17–19 (OS Unit 3)</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* 4. PER-TOPIC ACCURACY BARS */}
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-5 sm:p-7 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#262626]">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm sm:text-base font-bold text-white">
              Per-Topic Accuracy Breakdown
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] text-neutral-400 font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> &lt;50% Needs Review
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 50–79% Moderate
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500" /> ≥80% Proficient
            </span>
          </div>
        </div>

        <div className="space-y-3.5">
          {weakTopics.map((topic) => {
            const styling = getAccuracyTheme(topic.accuracy);

            return (
              <div
                key={topic.id}
                className="space-y-2.5 p-3.5 rounded-xl bg-[#1a1a1a] border border-[#262626] hover:border-[#404040] transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-neutral-200">
                      {topic.topicName}
                    </span>
                    {topic.courseCode && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#262626] text-neutral-400 border border-[#404040]">
                        {topic.courseCode}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-neutral-400 font-medium">
                      {topic.correctQuestions}/{topic.totalQuestions} correct
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded border ${styling.badge}`}
                    >
                      {topic.accuracy}%
                    </span>
                  </div>
                </div>

                {/* Horizontal Accuracy Bar */}
                <div className="w-full h-2 bg-[#262626] rounded-full overflow-hidden">
                  <div
                    className={`h-full ${styling.bar} rounded-full transition-all duration-500`}
                    style={{ width: `${Math.max(4, topic.accuracy)}%` }}
                  />
                </div>

                {/* Slide pointer and last reviewed */}
                <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-neutral-400 pt-0.5">
                  {topic.recommendedReviewSlide ? (
                    <span className="text-neutral-300 font-medium flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-indigo-400" />
                      <span>Target Slide: {topic.recommendedReviewSlide}</span>
                    </span>
                  ) : (
                    <span>Last reviewed: {topic.lastReviewed}</span>
                  )}

                  <span className={`font-semibold ${styling.text}`}>
                    {styling.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

