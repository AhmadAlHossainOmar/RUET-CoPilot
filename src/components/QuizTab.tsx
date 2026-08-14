import React, { useState } from 'react';
import { Sparkles, CheckCircle2, XCircle, ArrowRight, RotateCcw, Award, AlertTriangle, BookOpen, ChevronRight } from 'lucide-react';
import { QuizQuestion, CourseMaterial, QuizAttemptItem } from '../types';
import { QuizSkeleton } from './SkeletonLoader';

interface QuizTabProps {
  questions: QuizQuestion[];
  onGenerateQuiz: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onQuizCompleted: (
    score: number,
    total: number,
    results: { topic: string; isCorrect: boolean }[],
    attemptItems?: QuizAttemptItem[]
  ) => void;
  materials: CourseMaterial[];
  onGoToWeakTopics: () => void;
}

export const QuizTab: React.FC<QuizTabProps> = ({
  questions,
  onGenerateQuiz,
  isLoading,
  error,
  onRetry,
  onQuizCompleted,
  materials,
  onGoToWeakTopics,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answersHistory, setAnswersHistory] = useState<{ [index: number]: number }>({});
  const [isFinished, setIsFinished] = useState(false);

  const currentQuestion = questions[currentIndex];

  const handleSelectOption = (optionIndex: number) => {
    if (selectedOption !== null) return;

    setSelectedOption(optionIndex);
    const newAnswers = { ...answersHistory, [currentIndex]: optionIndex };
    setAnswersHistory(newAnswers);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      let correctCount = 0;
      const resultsSummary = questions.map((q, idx) => {
        const chosen = answersHistory[idx];
        const isCorrect = chosen === q.correctIndex;
        if (isCorrect) correctCount++;
        return {
          topic: q.topic,
          isCorrect,
        };
      });

      const attemptItems: QuizAttemptItem[] = questions.map((q, idx) => {
        const chosenIdx = answersHistory[idx];
        const chosenText = typeof chosenIdx === 'number' && q.options[chosenIdx] ? q.options[chosenIdx] : 'No answer';
        const correctText = q.options[q.correctIndex] || 'Correct answer';
        return {
          questionId: q.id,
          topic: q.topic,
          question: q.question,
          selectedOption: chosenText,
          correctOption: correctText,
          isCorrect: chosenIdx === q.correctIndex,
          slideReference: q.slideReference,
          explanation: q.explanation,
        };
      });

      setIsFinished(true);
      onQuizCompleted(correctCount, questions.length, resultsSummary, attemptItems);
    }
  };

  const handleResetQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswersHistory({});
    setIsFinished(false);
  };

  const handleGenerateNew = () => {
    handleResetQuiz();
    onGenerateQuiz();
  };

  // 1. Loading State
  if (isLoading) {
    return (
      <div className="space-y-4 max-w-2xl mx-auto">
        <div className="flex items-center justify-between px-1">
          <p className="text-xs text-neutral-400">
            Synthesizing 5 exam questions from your course slides...
          </p>
        </div>
        <QuizSkeleton />
      </div>
    );
  }

  // 2. Error State
  if (error) {
    return (
      <div className="max-w-xl mx-auto bg-[#171717] border border-[#262626] rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-400 border border-red-500/20 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-neutral-200">Unable to generate quiz</h3>
        <p className="text-xs text-neutral-400">{error}</p>
        <div className="pt-2 flex justify-center gap-3">
          <button
            onClick={onRetry}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry Generation</span>
          </button>
        </div>
      </div>
    );
  }

  // 3. Empty State (No active quiz)
  if (questions.length === 0) {
    return (
      <div className="max-w-xl mx-auto bg-[#171717] border border-[#262626] rounded-2xl p-8 sm:p-12 text-center space-y-5 shadow-2xl">
        <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto shadow-inner">
          <Sparkles className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-bold text-white">
            Test your knowledge with an AI Quiz
          </h3>
          <p className="text-xs text-neutral-400 leading-relaxed max-w-md mx-auto">
            RUET CoPilot generates 5 multiple choice questions directly based on your uploaded course slides, with instant feedback and slide citations.
          </p>
        </div>

        <div className="pt-3">
          <button
            onClick={handleGenerateNew}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm inline-flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Quiz</span>
          </button>
        </div>

        <p className="text-[11px] text-neutral-500">
          Source:{' '}
          {materials.length > 0
            ? `${materials.length} uploaded PDF materials`
            : 'Default RUET CSE slides'}
        </p>
      </div>
    );
  }

  // 4. Quiz Finished Screen (Score Summary)
  if (isFinished) {
    let score = 0;
    questions.forEach((q, idx) => {
      if (answersHistory[idx] === q.correctIndex) score++;
    });
    const percentage = Math.round((score / questions.length) * 100);

    return (
      <div className="max-w-2xl mx-auto bg-[#171717] border border-[#262626] rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in">
        {/* Score Badge */}
        <div className="text-center space-y-3 pb-6 border-b border-[#262626]">
          <div className="w-16 h-16 rounded-3xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Quiz Completed
            </span>
            <h2 className="text-3xl font-extrabold text-white mt-1">
              {score} / {questions.length}
              <span className="text-lg font-normal text-neutral-400 ml-2">
                ({percentage}%)
              </span>
            </h2>
          </div>

          <p className="text-xs text-neutral-400 max-w-md mx-auto">
            {percentage >= 80
              ? 'Excellent performance! You have a solid grasp of these course concepts.'
              : percentage >= 50
              ? 'Good effort! Review the slide citations below to reinforce the concepts you missed.'
              : 'Several key topics need attention before the exam. Check your Weak Topics tab.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={handleGenerateNew}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl inline-flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-indigo-600/30"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Take New Quiz</span>
            </button>

            <button
              onClick={onGoToWeakTopics}
              className="px-4 py-2 bg-[#262626] hover:bg-[#333333] border border-[#404040] text-neutral-200 text-xs font-semibold rounded-xl inline-flex items-center gap-2 transition-all cursor-pointer"
            >
              <span>View Weak Topics &amp; Plan</span>
              <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
            </button>
          </div>
        </div>

        {/* Detailed Question Review List */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Review Questions &amp; Slide References
          </h4>

          {questions.map((q, idx) => {
            const userAnswer = answersHistory[idx];
            const isCorrect = userAnswer === q.correctIndex;

            return (
              <div
                key={q.id}
                className={`p-4 rounded-xl border transition-all ${
                  isCorrect
                    ? 'bg-green-500/5 border-green-500/20'
                    : 'bg-red-500/5 border-red-500/20'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span className="text-xs font-semibold text-neutral-200">
                      Q{idx + 1}: {q.topic}
                    </span>
                    {q.difficulty && (
                      <span
                        className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border uppercase tracking-wider ${
                          q.difficulty === 'easy'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                            : q.difficulty === 'hard'
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                            : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                        }`}
                      >
                        {q.difficulty}
                      </span>
                    )}
                  </div>

                  <span className="text-[10px] font-bold text-indigo-300 bg-[#262626] border border-[#404040] px-2 py-0.5 rounded uppercase tracking-tight">
                    {q.citation || q.slideReference}
                  </span>
                </div>

                <p className="text-xs text-neutral-300 font-medium mb-2 pl-6">
                  {q.question}
                </p>

                <div className="pl-6 text-[11px] space-y-1 text-neutral-400">
                  <p>
                    <strong className="text-neutral-300">Correct Answer:</strong>{' '}
                    <span className="text-green-300">{q.options[q.correctIndex]}</span>
                  </p>
                  {!isCorrect && userAnswer !== undefined && (
                    <p>
                      <strong className="text-neutral-300">Your Answer:</strong>{' '}
                      <span className="text-red-300">{q.options[userAnswer]}</span>
                    </p>
                  )}
                  <p className="pt-1 text-neutral-300 leading-relaxed italic">
                    "{q.explanation}"
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 5. Active Quiz MCQ Card Screen (One at a time)
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Header bar: Progress & Topic */}
      <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-neutral-200">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span className="text-neutral-600">•</span>
          <span className="px-2 py-0.5 rounded-full bg-[#1a1a1a] border border-[#262626] text-neutral-300 font-medium">
            {currentQuestion.topic}
          </span>
          {currentQuestion.difficulty && (
            <span
              className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border uppercase tracking-wider ${
                currentQuestion.difficulty === 'easy'
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                  : currentQuestion.difficulty === 'hard'
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                  : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
              }`}
            >
              {currentQuestion.difficulty}
            </span>
          )}
        </div>

        <button
          onClick={handleGenerateNew}
          className="text-[11px] text-neutral-400 hover:text-white transition-colors cursor-pointer"
        >
          Restart
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-[#262626] rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 transition-all duration-300"
          style={{
            width: `${((currentIndex + 1) / questions.length) * 100}%`,
          }}
        />
      </div>

      {/* Main MCQ Card */}
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-5 sm:p-7 space-y-6 shadow-2xl">
        {/* Question Text */}
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white leading-snug">
            {currentQuestion.question}
          </h3>
        </div>

        {/* 4 Options */}
        <div className="grid grid-cols-1 gap-3">
          {currentQuestion.options.map((option, optIdx) => {
            const hasAnswered = selectedOption !== null;
            const isSelected = selectedOption === optIdx;
            const isCorrect = optIdx === currentQuestion.correctIndex;

            let optionStyle = 'bg-[#1a1a1a] border-[#262626] text-neutral-200 hover:border-indigo-500/50 hover:bg-[#202020]';

            if (hasAnswered) {
              if (isCorrect) {
                optionStyle = 'bg-green-500/10 border-green-500 text-green-200 font-medium';
              } else if (isSelected) {
                optionStyle = 'bg-red-500/10 border-red-500 text-red-200';
              } else {
                optionStyle = 'bg-[#1a1a1a]/40 border-[#262626] text-neutral-500 opacity-60';
              }
            }

            return (
              <button
                key={optIdx}
                onClick={() => handleSelectOption(optIdx)}
                disabled={hasAnswered}
                className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-start justify-between gap-3 cursor-pointer disabled:cursor-default ${optionStyle}`}
              >
                <div className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#262626] text-neutral-300 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 border border-[#404040]">
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span className="leading-snug">{option}</span>
                </div>

                {hasAnswered && isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
                )}
                {hasAnswered && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Feedback Explanation Box */}
        {selectedOption !== null && (
          <div className="p-4 rounded-xl bg-[#1a1a1a] border border-[#262626] space-y-2 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-200 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                <span>Explanation</span>
              </span>

              <span className="text-[10px] font-bold text-indigo-300 bg-[#262626] border border-[#404040] px-2 py-0.5 rounded uppercase tracking-tight">
                {currentQuestion.citation || currentQuestion.slideReference}
              </span>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed">
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Card Footer Next Button */}
        {selectedOption !== null && (
          <div className="flex justify-end pt-2">
            <button
              onClick={handleNext}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold rounded-xl inline-flex items-center gap-2 shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <span>
                {currentIndex === questions.length - 1 ? 'View Final Score' : 'Next Question'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

