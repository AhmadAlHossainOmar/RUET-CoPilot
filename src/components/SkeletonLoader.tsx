import React from 'react';

export const ChatMessageSkeleton: React.FC = () => {
  return (
    <div className="flex gap-3.5 items-start animate-pulse">
      <div className="w-8 h-8 rounded-lg bg-[#262626] shrink-0 border border-[#404040]" />
      <div className="flex-1 space-y-2.5 max-w-2xl">
        <div className="h-4 bg-[#1a1a1a] rounded w-1/4" />
        <div className="h-4 bg-[#1a1a1a] rounded w-full" />
        <div className="h-4 bg-[#1a1a1a] rounded w-5/6" />
        <div className="h-4 bg-[#1a1a1a] rounded w-3/5" />
        <div className="pt-2 flex gap-2">
          <div className="h-5 bg-[#262626] rounded w-16 border border-[#404040]" />
          <div className="h-5 bg-[#262626] rounded w-20 border border-[#404040]" />
        </div>
      </div>
    </div>
  );
};

export const QuizSkeleton: React.FC = () => {
  return (
    <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 sm:p-8 space-y-6 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-4 bg-[#262626] rounded w-28" />
        <div className="h-6 bg-[#262626] rounded-full w-24" />
      </div>

      <div className="space-y-3">
        <div className="h-5 bg-[#262626] rounded w-3/4" />
        <div className="h-5 bg-[#262626] rounded w-full" />
      </div>

      <div className="grid grid-cols-1 gap-3 pt-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-14 bg-[#1a1a1a] rounded-xl border border-[#262626] flex items-center px-4"
          >
            <div className="w-6 h-6 rounded-full bg-[#262626] mr-3" />
            <div className="h-4 bg-[#262626] rounded w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const WeakTopicsSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 space-y-4">
        <div className="h-5 bg-[#262626] rounded w-48" />
        <div className="space-y-5 pt-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <div className="h-4 bg-[#262626] rounded w-1/3" />
                <div className="h-4 bg-[#262626] rounded w-12" />
              </div>
              <div className="h-2.5 bg-[#262626] rounded-full w-full" />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 space-y-4">
        <div className="h-5 bg-[#262626] rounded w-44" />
        <div className="h-4 bg-[#262626] rounded w-full" />
        <div className="h-4 bg-[#262626] rounded w-4/5" />
        <div className="h-9 bg-[#262626] rounded-xl w-36" />
      </div>
    </div>
  );
};

