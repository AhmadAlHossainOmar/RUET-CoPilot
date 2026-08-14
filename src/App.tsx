import { useState, useEffect } from 'react';
import { MessageSquare, HelpCircle, Target, Calendar } from 'lucide-react';
import {
  CourseMaterial,
  ChatMessage,
  QuizQuestion,
  WeakTopic,
  ActiveTab,
  QuizAttempt,
  QuizAttemptItem,
  CoachAnalysis,
  DeadlineItem,
} from './types';
import {
  INITIAL_MATERIALS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_WEAK_TOPICS,
  INITIAL_DEADLINES,
} from './utils/defaultData';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { AskTab } from './components/AskTab';
import { QuizTab } from './components/QuizTab';
import { WeakTopicsTab } from './components/WeakTopicsTab';
import { DeadlinesTab } from './components/DeadlinesTab';

export default function App() {
  // LocalStorage-backed state
  const [materials, setMaterials] = useState<CourseMaterial[]>(() => {
    const saved = localStorage.getItem('ruet_copilot_materials');
    return saved ? JSON.parse(saved) : INITIAL_MATERIALS;
  });

  const [hasUserUploaded, setHasUserUploaded] = useState<boolean>(() => {
    const saved = localStorage.getItem('ruet_copilot_user_uploaded');
    return saved ? JSON.parse(saved) : false;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>(() => {
    const saved = localStorage.getItem('ruet_copilot_tab');
    return (saved as ActiveTab) || 'ask';
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('ruet_copilot_messages');
    return saved ? JSON.parse(saved) : INITIAL_CHAT_MESSAGES;
  });

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(() => {
    const saved = localStorage.getItem('ruet_copilot_quiz');
    return saved ? JSON.parse(saved) : [];
  });

  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>(() => {
    const saved = localStorage.getItem('ruet_copilot_weaktpc');
    return saved ? JSON.parse(saved) : INITIAL_WEAK_TOPICS;
  });

  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(() => {
    const saved = localStorage.getItem('ruet_copilot_attempts');
    return saved ? JSON.parse(saved) : [];
  });

  const [coachAnalysis, setCoachAnalysis] = useState<CoachAnalysis | null>(() => {
    const saved = localStorage.getItem('ruet_copilot_coach');
    return saved ? JSON.parse(saved) : null;
  });

  const [deadlines, setDeadlines] = useState<DeadlineItem[]>(() => {
    const saved = localStorage.getItem('ruet_copilot_deadlines');
    return saved ? JSON.parse(saved) : INITIAL_DEADLINES;
  });

  // UI state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Async loading & error states
  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [lastAskedQuestion, setLastAskedQuestion] = useState<string | null>(null);

  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  const [isLoadingCoach, setIsLoadingCoach] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  const [isLoadingDeadlines, setIsLoadingDeadlines] = useState(false);
  const [deadlinesError, setDeadlinesError] = useState<string | null>(null);

  // Determine if viewing default sample data (hidden once user uploads their own PDF)
  const isSampleData = !hasUserUploaded && materials.length > 0 && materials.every((m) => m.id.startsWith('sample-'));

  // Persistence effects
  useEffect(() => {
    localStorage.setItem('ruet_copilot_materials', JSON.stringify(materials));
  }, [materials]);

  useEffect(() => {
    localStorage.setItem('ruet_copilot_user_uploaded', JSON.stringify(hasUserUploaded));
  }, [hasUserUploaded]);

  useEffect(() => {
    localStorage.setItem('ruet_copilot_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('ruet_copilot_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('ruet_copilot_quiz', JSON.stringify(quizQuestions));
  }, [quizQuestions]);

  useEffect(() => {
    localStorage.setItem('ruet_copilot_weaktpc', JSON.stringify(weakTopics));
  }, [weakTopics]);

  useEffect(() => {
    localStorage.setItem('ruet_copilot_attempts', JSON.stringify(quizAttempts));
  }, [quizAttempts]);

  useEffect(() => {
    if (coachAnalysis) {
      localStorage.setItem('ruet_copilot_coach', JSON.stringify(coachAnalysis));
    }
  }, [coachAnalysis]);

  useEffect(() => {
    localStorage.setItem('ruet_copilot_deadlines', JSON.stringify(deadlines));
  }, [deadlines]);

  // If opening Weak Topics tab and no coach analysis yet, fetch one
  useEffect(() => {
    if (activeTab === 'weak-topics' && !coachAnalysis && (weakTopics.length > 0 || quizAttempts.length > 0)) {
      handleRefreshCoach();
    }
  }, [activeTab]);

  // Sidebar Actions
  const handleAddMaterial = (material: CourseMaterial) => {
    setHasUserUploaded(true);
    setMaterials((prev) => [material, ...prev]);
  };

  const handleRemoveMaterial = (id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  const handleLoadSamples = () => {
    setHasUserUploaded(false);
    setMaterials(INITIAL_MATERIALS);
  };

  // 1. ASK ACTION
  const handleSendMessage = async (
    text: string,
    options?: { detailed?: boolean; originalQuestion?: string }
  ) => {
    setAskError(null);
    setLastAskedQuestion(text);

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsAsking(true);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'ask',
          question: text,
          detailed: options?.detailed || false,
          materials: materials,
          history: messages.slice(-4),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.details || data.error || 'Failed to get answer from RUET CoPilot AI service.');
      }

      const assistantMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: data.answer || 'Here is the answer based on your course slides.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citation: data.citation || 'Slide 1',
        slideNumber: data.slideNumber,
        sourceDoc: data.sourceName,
        userQuestion: options?.originalQuestion || text,
        isDetailed: options?.detailed || false,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error('Ask error:', err);
      setAskError(err?.message || 'Unable to connect to the study AI service. Please retry.');
    } finally {
      setIsAsking(false);
    }
  };

  const handleExplainMore = (originalQuestion: string) => {
    const detailedPrompt = `Explain in more detail with comprehensive in-depth breakdown, derivations, and examples from the slides: "${originalQuestion}"`;
    handleSendMessage(detailedPrompt, { detailed: true, originalQuestion });
  };

  const handleRetryAsk = () => {
    if (lastAskedQuestion) {
      handleSendMessage(lastAskedQuestion);
    }
  };

  // 2. QUIZ ACTION
  const handleGenerateQuiz = async () => {
    setQuizError(null);
    setIsGeneratingQuiz(true);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'quiz',
          materials: materials,
          weakTopics: weakTopics,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.details || data.error || 'Quiz generation failed. Please retry.');
      }

      if (data.questions && data.questions.length > 0) {
        setQuizQuestions(data.questions);
      } else {
        throw new Error('No quiz questions returned from service.');
      }
    } catch (err: any) {
      console.error('Quiz error:', err);
      setQuizError(err?.message || 'Failed to synthesize quiz. Please check connection and retry.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  // Quiz completion updates accuracy per topic in state & creates fresh coach diagnostic analysis
  const handleQuizCompleted = (
    score: number,
    total: number,
    results: { topic: string; isCorrect: boolean }[],
    attemptItems?: QuizAttemptItem[]
  ) => {
    // 1. Create a quiz attempt record
    const newAttempt: QuizAttempt = {
      id: `attempt-${Date.now()}`,
      timestamp: new Date().toISOString(),
      score,
      total,
      percentage: Math.round((score / total) * 100),
      items: attemptItems || [],
    };

    const updatedAttempts = [newAttempt, ...quizAttempts];
    setQuizAttempts(updatedAttempts);

    // 2. Update weak topics table
    let updatedWeak = [...weakTopics];
    results.forEach((res) => {
      const existingIdx = updatedWeak.findIndex(
        (t) => t.topicName.toLowerCase() === res.topic.toLowerCase()
      );

      if (existingIdx >= 0) {
        const item = updatedWeak[existingIdx];
        const newTotal = item.totalQuestions + 1;
        const newCorrect = item.correctQuestions + (res.isCorrect ? 1 : 0);
        const newAccuracy = Math.round((newCorrect / newTotal) * 100);

        updatedWeak[existingIdx] = {
          ...item,
          totalQuestions: newTotal,
          correctQuestions: newCorrect,
          accuracy: newAccuracy,
          lastReviewed: 'Just now',
        };
      } else {
        updatedWeak.push({
          id: `wt-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          topicName: res.topic,
          totalQuestions: 1,
          correctQuestions: res.isCorrect ? 1 : 0,
          accuracy: res.isCorrect ? 100 : 0,
          lastReviewed: 'Just now',
          recommendedReviewSlide: 'Review course slides',
        });
      }
    });

    setWeakTopics(updatedWeak);

    // 3. Auto-refresh Coach Diagnostic in background
    handleRefreshCoach(updatedAttempts, updatedWeak);
  };

  // 3. WEAK TOPICS / AI COACH DIAGNOSIS ACTION
  const handleRefreshCoach = async (
    customAttempts?: QuizAttempt[],
    customWeakTopics?: WeakTopic[]
  ) => {
    setCoachError(null);
    setIsLoadingCoach(true);

    const attemptsToSend = customAttempts || quizAttempts;
    const weakToSend = customWeakTopics || weakTopics;

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'coach',
          materials: materials,
          weakTopics: weakToSend,
          attempts: attemptsToSend,
        }),
      });

      if (!response.ok) {
        throw new Error('Could not analyze weak topics.');
      }

      const data = await response.json();
      if (data.coachAnalysis) {
        setCoachAnalysis(data.coachAnalysis);
      }
    } catch (err: any) {
      console.error('Coach diagnostic error:', err);
      setCoachError('Failed to refresh AI diagnostic analysis. Click retry.');
    } finally {
      setIsLoadingCoach(false);
    }
  };

  // 4. DEADLINES EXTRACTION ACTION
  const handleExtractDeadlines = async () => {
    setIsLoadingDeadlines(true);
    setDeadlinesError(null);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'deadlines',
          materials: materials,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to extract deadlines from course materials.');
      }

      const data = await response.json();
      if (data.deadlines) {
        setDeadlines(data.deadlines);
      }
    } catch (err: any) {
      console.error('Deadlines extraction error:', err);
      setDeadlinesError('Failed to extract deadlines. Please retry.');
    } finally {
      setIsLoadingDeadlines(false);
    }
  };

  return (
    <div className="h-screen w-full overflow-hidden bg-[#0a0a0a] text-neutral-200 flex flex-row font-sans">
      {/* Left Sidebar: fixed-width column w-72, shrink-0, independent scrolling */}
      <Sidebar
        materials={materials}
        onAddMaterial={handleAddMaterial}
        onRemoveMaterial={handleRemoveMaterial}
        onLoadSamples={handleLoadSamples}
        isOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Column: spans full remaining width, contains Header and independent scrolling main area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header - spans ONLY the main content column */}
        <Header
          materialsCount={materials.length}
          mobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
          isSampleData={isSampleData}
        />

        {/* Main Content Area with 4 Tabs - scrolls independently */}
        <main className="flex-1 min-w-0 overflow-y-auto bg-[#0a0a0a] p-3 sm:p-6 lg:p-8">
          <div className="max-w-5xl w-full mx-auto space-y-4 sm:space-y-6">
            {/* Tabs Navigation */}
            <div className="flex items-center justify-between border-b border-[#262626] pb-3">
              <nav className="flex items-center gap-1 sm:gap-1.5 p-1 bg-[#171717] border border-[#262626] rounded-xl w-full sm:w-auto justify-between sm:justify-start overflow-x-auto scrollbar-none">
                <button
                  onClick={() => setActiveTab('ask')}
                  className={`flex-1 sm:flex-initial px-2.5 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'ask'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-neutral-400 hover:text-white hover:bg-[#202020]'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Ask</span>
                </button>

                <button
                  onClick={() => setActiveTab('quiz')}
                  className={`flex-1 sm:flex-initial px-2.5 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'quiz'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-neutral-400 hover:text-white hover:bg-[#202020]'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Quiz</span>
                </button>

                <button
                  onClick={() => setActiveTab('weak-topics')}
                  className={`flex-1 sm:flex-initial px-2.5 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'weak-topics'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-neutral-400 hover:text-white hover:bg-[#202020]'
                  }`}
                >
                  <Target className="w-4 h-4" />
                  <span>Weak Topics</span>
                </button>

                <button
                  onClick={() => setActiveTab('deadlines')}
                  className={`flex-1 sm:flex-initial px-2.5 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    activeTab === 'deadlines'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-neutral-400 hover:text-white hover:bg-[#202020]'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Deadlines</span>
                </button>
              </nav>

              <div className="hidden sm:block text-xs text-neutral-500">
                Rajshahi University of Engineering &amp; Technology
              </div>
            </div>

            {/* Active Tab View */}
            {activeTab === 'ask' && (
              <AskTab
                messages={messages}
                onSendMessage={handleSendMessage}
                onExplainMore={handleExplainMore}
                isLoading={isAsking}
                error={askError}
                onRetry={handleRetryAsk}
                materials={materials}
              />
            )}

            {activeTab === 'quiz' && (
              <QuizTab
                questions={quizQuestions}
                onGenerateQuiz={handleGenerateQuiz}
                isLoading={isGeneratingQuiz}
                error={quizError}
                onRetry={handleGenerateQuiz}
                onQuizCompleted={handleQuizCompleted}
                materials={materials}
                onGoToWeakTopics={() => setActiveTab('weak-topics')}
              />
            )}

            {activeTab === 'weak-topics' && (
              <WeakTopicsTab
                weakTopics={weakTopics}
                quizAttempts={quizAttempts}
                coachAnalysis={coachAnalysis}
                isLoadingCoach={isLoadingCoach}
                error={coachError}
                onRefreshCoach={() => handleRefreshCoach()}
                onTakeQuiz={() => {
                  setActiveTab('quiz');
                  if (quizQuestions.length === 0) {
                    handleGenerateQuiz();
                  }
                }}
              />
            )}

            {activeTab === 'deadlines' && (
              <DeadlinesTab
                deadlines={deadlines}
                materials={materials}
                isLoading={isLoadingDeadlines}
                error={deadlinesError}
                onRefreshDeadlines={handleExtractDeadlines}
              />
            )}
          </div>
        </main>

        {/* One-line Footer */}
        <footer className="py-2.5 px-4 text-center text-xs text-neutral-500 border-t border-[#1f1f1f] bg-[#0f0f0f] shrink-0">
          Built with Gemini 2.5 Flash · RUET CoPilot
        </footer>
      </div>
    </div>
  );
}
