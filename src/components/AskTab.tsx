import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  AlertTriangle,
  RefreshCw,
  MessageSquare,
  BookmarkCheck,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  BookOpen,
  Video,
  FileText,
  Loader2,
  GraduationCap,
} from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { ChatMessage, CourseMaterial, DeepDiveResource } from '../types';
import { ChatMessageSkeleton } from './SkeletonLoader';

interface AskTabProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, options?: { detailed?: boolean; originalQuestion?: string }) => Promise<void>;
  onExplainMore?: (originalQuestion: string) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  materials: CourseMaterial[];
}

const SAMPLE_QUESTIONS = [
  'Summarize Slide 20',
  'Explain Graph Theory basics',
  'Key formulas in this PDF',
  'Can you explain the difference between BFS and DFS as mentioned in Lec1?',
];

export const AskTab: React.FC<AskTabProps> = ({
  messages,
  onSendMessage,
  onExplainMore,
  isLoading,
  error,
  onRetry,
  materials,
}) => {
  const [inputText, setInputText] = useState('');
  const [activeCitationDetail, setActiveCitationDetail] = useState<{ citation: string; text?: string } | null>(null);

  // Go deeper state per message
  const [expandedDeepDive, setExpandedDeepDive] = useState<Record<string, boolean>>({});
  const [deepDiveData, setDeepDiveData] = useState<Record<string, DeepDiveResource[]>>({});
  const [deepDiveLoading, setDeepDiveLoading] = useState<Record<string, boolean>>({});
  const [deepDiveError, setDeepDiveError] = useState<Record<string, string | null>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, error]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const text = inputText.trim();
    setInputText('');
    onSendMessage(text);
  };

  const handleQuickQuestion = (q: string) => {
    if (isLoading) return;
    onSendMessage(q);
  };

  const getAssociatedQuestion = (msgIndex: number, msg: ChatMessage): string => {
    if (msg.userQuestion) return msg.userQuestion;
    for (let i = msgIndex - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        return messages[i].text;
      }
    }
    return 'the core concepts and formulas from these slides';
  };

  const toggleDeepDive = async (msgId: string, topicQuery: string, answerText: string) => {
    const isCurrentlyExpanded = !!expandedDeepDive[msgId];
    setExpandedDeepDive((prev) => ({ ...prev, [msgId]: !isCurrentlyExpanded }));

    // If opening and no resources yet, fetch from API
    if (!isCurrentlyExpanded && !deepDiveData[msgId] && !deepDiveLoading[msgId]) {
      setDeepDiveLoading((prev) => ({ ...prev, [msgId]: true }));
      setDeepDiveError((prev) => ({ ...prev, [msgId]: null }));

      try {
        const response = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'deeper',
            topic: topicQuery,
            question: topicQuery,
            answerContext: answerText.slice(0, 300),
            materials: materials,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to load deep dive resources');
        }

        const data = await response.json();
        if (data.resources && Array.isArray(data.resources) && data.resources.length > 0) {
          setDeepDiveData((prev) => ({ ...prev, [msgId]: data.resources }));
        } else {
          throw new Error('No resources returned.');
        }
      } catch (err: any) {
        console.error('Deep dive fetch error:', err);
        setDeepDiveError((prev) => ({
          ...prev,
          [msgId]: 'Could not load resources right now. Click retry to try again.',
        }));
      } finally {
        setDeepDiveLoading((prev) => ({ ...prev, [msgId]: false }));
      }
    }
  };

  const getDomainFromUrl = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      return 'web link';
    }
  };

  const getResourceIcon = (url: string, title: string) => {
    const lower = (url + ' ' + title).toLowerCase();
    if (lower.includes('youtube') || lower.includes('youtu.be') || lower.includes('video') || lower.includes('lecture')) {
      return <Video className="w-4 h-4 text-rose-400 shrink-0" />;
    }
    if (lower.includes('book') || lower.includes('ostep') || lower.includes('chapter') || lower.includes('pdf')) {
      return <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />;
    }
    return <FileText className="w-4 h-4 text-indigo-400 shrink-0" />;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-h-[900px] bg-[#0a0a0a] rounded-2xl border border-[#262626] overflow-hidden shadow-2xl">
      {/* Materials context badge banner */}
      <div className="px-4 py-2.5 bg-[#0f0f0f] border-b border-[#262626] flex items-center justify-between text-xs text-neutral-400">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>
            Context Active:{' '}
            <strong className="text-neutral-200">
              {materials.length > 0
                ? `${materials.length} uploaded PDF slides`
                : 'Default RUET CSE slides'}
            </strong>
          </span>
        </div>
        <span className="text-[11px] text-neutral-500 hidden sm:inline">
          Citations linked to slide numbers
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mb-4">
              <MessageSquare className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-neutral-200 mb-1.5">
              Ask questions from your course slides
            </h3>
            <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
              Get direct conceptual explanations, formulas, and slide references tailored for RUET semester exams.
            </p>

            <div className="w-full space-y-2 text-left">
              <p className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider px-1">
                Suggested study questions:
              </p>
              {SAMPLE_QUESTIONS.map((sq, i) => (
                <button
                  key={i}
                  onClick={() => handleQuickQuestion(sq)}
                  className="w-full text-left text-xs p-3 rounded-xl bg-[#171717] hover:bg-[#1a1a1a] border border-[#262626] hover:border-indigo-500/40 text-neutral-300 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <span className="truncate pr-2">{sq}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-indigo-400 shrink-0 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={msg.id}
              className={`flex gap-3 sm:gap-4 items-start ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                  AI
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white p-4 rounded-2xl rounded-tr-none shadow-lg'
                    : 'bg-[#1a1a1a] border border-[#262626] p-4 rounded-2xl rounded-tl-none text-neutral-300 shadow-sm'
                }`}
              >
                {/* Message Content */}
                {msg.role === 'assistant' ? (
                  <div className="markdown-content text-neutral-200 text-xs sm:text-sm">
                    <Markdown
                      remarkPlugins={[remarkGfm, remarkMath]}
                      rehypePlugins={[rehypeKatex]}
                      components={{
                        h1: ({ children }) => (
                          <h1 className="text-base sm:text-lg font-bold text-white mt-3 mb-2 pb-1 border-b border-[#333]">
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="text-sm sm:text-base font-bold text-white mt-3 mb-1.5 pb-0.5 border-b border-[#2d2d2d]">
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="text-xs sm:text-sm font-semibold text-indigo-300 mt-2.5 mb-1">
                            {children}
                          </h3>
                        ),
                        h4: ({ children }) => (
                          <h4 className="text-xs sm:text-sm font-semibold text-neutral-100 mt-2 mb-1">
                            {children}
                          </h4>
                        ),
                        p: ({ children }) => (
                          <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed mb-2.5 last:mb-0">
                            {children}
                          </p>
                        ),
                        ul: ({ children }) => (
                          <ul className="list-disc list-outside pl-5 space-y-1 text-xs sm:text-sm text-neutral-200 mb-2.5">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="list-decimal list-outside pl-5 space-y-1 text-xs sm:text-sm text-neutral-200 mb-2.5">
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className="leading-relaxed">
                            {children}
                          </li>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-semibold text-white">
                            {children}
                          </strong>
                        ),
                        em: ({ children }) => (
                          <em className="italic text-neutral-300">
                            {children}
                          </em>
                        ),
                        blockquote: ({ children }) => (
                          <blockquote className="border-l-2 border-indigo-500/70 pl-3 my-2.5 text-xs sm:text-sm text-neutral-300 italic bg-[#171717]/80 py-1 rounded-r">
                            {children}
                          </blockquote>
                        ),
                        code: ({ className, children, ...props }: any) => {
                          const isInline = !className && typeof children === 'string' && !children.includes('\n');
                          if (isInline) {
                            return (
                              <code className="px-1.5 py-0.5 rounded bg-[#262626] border border-[#383838] text-indigo-300 font-mono text-[11px] sm:text-xs">
                                {children}
                              </code>
                            );
                          }
                          return (
                            <pre className="p-3 my-2.5 rounded-xl bg-[#121212] border border-[#2d2d2d] overflow-x-auto text-[11px] sm:text-xs text-neutral-200 font-mono">
                              <code className={className} {...props}>{children}</code>
                            </pre>
                          );
                        },
                        table: ({ children }) => (
                          <div className="my-3 overflow-x-auto rounded-xl border border-[#2d2d2d]">
                            <table className="min-w-full text-xs text-neutral-300 divide-y divide-[#2d2d2d]">
                              {children}
                            </table>
                          </div>
                        ),
                        thead: ({ children }) => (
                          <thead className="bg-[#202020] text-neutral-200 font-semibold text-left">
                            {children}
                          </thead>
                        ),
                        tbody: ({ children }) => (
                          <tbody className="divide-y divide-[#262626] bg-[#171717]/40">
                            {children}
                          </tbody>
                        ),
                        tr: ({ children }) => (
                          <tr className="hover:bg-[#202020]/50 transition-colors">
                            {children}
                          </tr>
                        ),
                        th: ({ children }) => (
                          <th className="px-3 py-2 text-[11px] uppercase tracking-wider font-semibold text-neutral-200">
                            {children}
                          </th>
                        ),
                        td: ({ children }) => (
                          <td className="px-3 py-2 text-xs text-neutral-300">
                            {children}
                          </td>
                        ),
                        hr: () => <hr className="my-3 border-[#2d2d2d]" />,
                      }}
                    >
                      {msg.text}
                    </Markdown>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap space-y-2 font-normal">
                    {msg.text}
                  </div>
                )}

                {/* Assistant Footer: Citation, "Explain in more detail", and "Go deeper" Action Button */}
                {msg.role === 'assistant' && (
                  <div className="mt-3 pt-2.5 border-t border-[#262626] flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      {msg.citation && (
                        <div
                          onClick={() =>
                            setActiveCitationDetail(
                              activeCitationDetail?.citation === msg.citation
                                ? null
                                : { citation: msg.citation!, text: msg.sourceDoc }
                            )
                          }
                          role="button"
                          tabIndex={0}
                          title="Click to view slide reference details"
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#262626] border border-[#404040] text-[10px] font-bold text-indigo-300 uppercase tracking-tight hover:border-indigo-400 transition-all cursor-pointer"
                        >
                          <BookmarkCheck className="w-3 h-3 text-indigo-400" />
                          <span>{msg.citation}</span>
                        </div>
                      )}
                      <span className="text-[11px] text-neutral-500 hidden sm:inline">
                        verified from course slides
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      {/* Explain in more detail button */}
                      <button
                        type="button"
                        onClick={() => {
                          const originalQ = getAssociatedQuestion(idx, msg);
                          if (onExplainMore) {
                            onExplainMore(originalQ);
                          } else {
                            onSendMessage(
                              `Explain in more detail with comprehensive breakdown: "${originalQ}"`,
                              { detailed: true, originalQuestion: originalQ }
                            );
                          }
                        }}
                        disabled={isLoading}
                        title="Re-ask with instructions for a comprehensive, in-depth explanation"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 hover:text-indigo-200 border border-indigo-500/30 hover:border-indigo-400/60 text-xs font-medium transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs active:scale-[0.98]"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Explain in more detail</span>
                      </button>

                      {/* Collapsible "Go deeper" Button */}
                      <button
                        type="button"
                        onClick={() => {
                          const originalQ = getAssociatedQuestion(idx, msg);
                          toggleDeepDive(msg.id || `msg-${idx}`, originalQ, msg.text);
                        }}
                        title="Explore 3 free learning resources (YouTube, textbooks, docs) via Google Search Grounding"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer shadow-xs active:scale-[0.98] ${
                          expandedDeepDive[msg.id || `msg-${idx}`]
                            ? 'bg-neutral-800 text-neutral-100 border border-neutral-600 shadow-xs'
                            : 'bg-[#1e1e1e] hover:bg-[#262626] text-neutral-300 hover:text-white border border-[#383838]'
                        }`}
                      >
                        <Compass className={`w-3.5 h-3.5 ${expandedDeepDive[msg.id || `msg-${idx}`] ? 'text-indigo-400' : 'text-neutral-400'}`} />
                        <span>Go deeper</span>
                        {expandedDeepDive[msg.id || `msg-${idx}`] ? (
                          <ChevronUp className="w-3 h-3 text-neutral-400 ml-0.5" />
                        ) : (
                          <ChevronDown className="w-3 h-3 text-neutral-400 ml-0.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Collapsible "Go deeper" Learning Resources Section */}
                {msg.role === 'assistant' && expandedDeepDive[msg.id || `msg-${idx}`] && (
                  <div className="mt-3 pt-3 border-t border-[#262626] bg-[#0d0d0d] -mx-4 -mb-4 p-3.5 sm:p-4 rounded-b-2xl animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-indigo-400" />
                        <span className="text-xs font-semibold text-neutral-200">
                          Recommended Learning Resources
                        </span>
                      </div>
                      <span className="text-[10px] text-neutral-400 flex items-center gap-1 bg-[#1a1a1a] px-2 py-0.5 rounded-full border border-[#2a2a2a]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block"></span>
                        Google Search Grounded
                      </span>
                    </div>

                    {/* Loading state */}
                    {deepDiveLoading[msg.id || `msg-${idx}`] && (
                      <div className="py-6 flex flex-col items-center justify-center gap-2 text-center text-xs text-neutral-400">
                        <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                        <span>Searching university textbooks, YouTube lectures & docs...</span>
                      </div>
                    )}

                    {/* Error state with retry */}
                    {!deepDiveLoading[msg.id || `msg-${idx}`] && deepDiveError[msg.id || `msg-${idx}`] && (
                      <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-center justify-between gap-2">
                        <span>{deepDiveError[msg.id || `msg-${idx}`]}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const originalQ = getAssociatedQuestion(idx, msg);
                            toggleDeepDive(msg.id || `msg-${idx}`, originalQ, msg.text);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-200 text-xs font-medium cursor-pointer"
                        >
                          Retry
                        </button>
                      </div>
                    )}

                    {/* 3 Compact Resource Cards */}
                    {!deepDiveLoading[msg.id || `msg-${idx}`] && (deepDiveData[msg.id || `msg-${idx}`] || []).length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {(deepDiveData[msg.id || `msg-${idx}`] || []).map((res, rIdx) => (
                          <a
                            key={rIdx}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group p-3 rounded-xl bg-[#171717] hover:bg-[#1f1f1f] border border-[#2a2a2a] hover:border-indigo-500/50 transition-all flex flex-col justify-between text-left cursor-pointer shadow-xs hover:shadow-md hover:shadow-indigo-500/5"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2 mb-1.5">
                                <div className="p-1 rounded-md bg-[#222222] border border-[#333333] group-hover:border-indigo-500/40 transition-colors">
                                  {getResourceIcon(res.url, res.title)}
                                </div>
                                <span className="text-[10px] font-medium text-neutral-400 group-hover:text-indigo-300 transition-colors flex items-center gap-0.5 truncate max-w-[110px]">
                                  {getDomainFromUrl(res.url)}
                                  <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-70 group-hover:opacity-100" />
                                </span>
                              </div>

                              <h4 className="text-xs font-semibold text-neutral-200 group-hover:text-white line-clamp-2 leading-snug mb-1">
                                {res.title}
                              </h4>

                              <p className="text-[11px] text-neutral-400 line-clamp-2 leading-relaxed">
                                {res.reason}
                              </p>
                            </div>

                            <div className="mt-2.5 pt-2 border-t border-[#262626] flex items-center justify-between text-[10px] text-indigo-400 font-medium group-hover:text-indigo-300">
                              <span>Explore link</span>
                              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-[#262626] border border-[#404040] flex items-center justify-center text-xs font-semibold text-neutral-300 shrink-0 mt-0.5">
                  S.K
                </div>
              )}
            </div>
          ))
        )}

        {/* Loading skeleton */}
        {isLoading && <ChatMessageSkeleton />}

        {/* Friendly Error & Retry State */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-200 font-medium transition-colors shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry question</span>
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts & Input bar */}
      <div className="p-3 sm:p-4 bg-[#0f0f0f] border-t border-[#262626] flex flex-col gap-3">
        {/* Quick prompt suggestions pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {SAMPLE_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleQuickQuestion(q)}
              disabled={isLoading}
              className="whitespace-nowrap px-3 py-1.5 bg-[#171717] border border-[#262626] rounded-full text-xs text-neutral-400 hover:text-white hover:border-[#404040] transition-colors cursor-pointer disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Main Input Form */}
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask about your slides (e.g. 'Explain 3NF vs BCNF')..."
            disabled={isLoading}
            className="w-full bg-[#171717] border border-[#262626] rounded-xl py-3.5 pl-4 pr-14 text-sm text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-indigo-500/50 shadow-inner transition-all disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="absolute right-2 top-2 bottom-2 w-10 bg-indigo-600 rounded-lg flex items-center justify-center hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 transition-colors cursor-pointer"
            aria-label="Send message"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </form>

        <p className="text-center text-[10px] text-neutral-600">
          AI-generated responses can be inaccurate. Always cross-check with your official RUET course materials.
        </p>
      </div>
    </div>
  );
};

