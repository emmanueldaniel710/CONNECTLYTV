import React, { useState } from 'react';
import { 
  BookOpen, Award, CheckCircle2, AlertCircle, HelpCircle, ArrowRight,
  Coins, Sparkles, Star, Trophy 
} from 'lucide-react';
import { academyArticles } from '../data';
import { UserAccount, Transaction } from '../types';

interface EducationAcademyProps {
  user: UserAccount;
  setUser: React.Dispatch<React.SetStateAction<UserAccount>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  isDarkMode: boolean;
}

export default function EducationAcademy({
  user,
  setUser,
  transactions,
  setTransactions,
  isDarkMode
}: EducationAcademyProps) {
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizIsCorrect, setQuizIsCorrect] = useState<boolean | null>(null);
  const [completedArticles, setCompletedArticles] = useState<string[]>([]);
  const [payoutMsg, setPayoutMsg] = useState<string | null>(null);

  const activeArticle = academyArticles.find(art => art.id === activeArticleId);

  const selectArticleToRead = (articleId: string) => {
    setActiveArticleId(articleId);
    setSelectedOption(null);
    setQuizSubmitted(false);
    setQuizIsCorrect(null);
    setPayoutMsg(null);
  };

  const evaluateQuizAnswer = () => {
    if (!activeArticle || selectedOption === null) return;

    const isCorrect = selectedOption === activeArticle.quiz.correctAnswerIndex;
    setQuizSubmitted(true);
    setQuizIsCorrect(isCorrect);

    if (isCorrect) {
      if (completedArticles.includes(activeArticle.id)) {
        setPayoutMsg("Correct answer! However, you have already collected the Learn & Earn award for this lesson.");
        return;
      }

      // Credit cash reward!
      const cashGain = activeArticle.rewardAmount;
      setUser(prev => ({
        ...prev,
        spotBalance: prev.spotBalance + cashGain
      }));

      // Record transaction
      const tx: Transaction = {
        id: `quiz-gain-${Date.now()}`,
        type: 'AD_REWARD', // category ad reward / academy award
        amount: cashGain,
        asset: 'USDT',
        timestamp: new Date().toISOString(),
        status: 'COMPLETED',
        txHash: `ACADEMY_COMPLETED_${activeArticle.id.toUpperCase()}`
      };
      setTransactions(prev => [tx, ...prev]);

      // Complete
      setCompletedArticles(prev => [...prev, activeArticle.id]);
      setPayoutMsg(`Excellent work! Spot balance instantly was credited with +$${cashGain.toFixed(2)} USDT.`);
    } else {
      setPayoutMsg("Incorrect answer. Read the summary and try again to unlock the award.");
    }
  };

  return (
    <div id="academy-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      
      {/* Side list of available courses (5 cols) */}
      <div id="academy-sidebar" className="lg:col-span-5 space-y-4">
        <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-805' : 'bg-white border-zinc-200'} shadow-sm`}>
          <div className="space-y-1 mb-4">
            <span className="text-[10px] bg-emerald-500/10 text-emerald-500 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              LEARN & EARN PORTAL
            </span>
            <h2 className={`text-base font-display font-semibold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Academy Courses</h2>
            <p className="text-zinc-400 text-xs">Complete core modules to earn direct cash balances.</p>
          </div>

          <div className="space-y-2">
            {academyArticles.map(article => {
              const isDone = completedArticles.includes(article.id);
              const isReading = activeArticleId === article.id;
              return (
                <div
                  key={article.id}
                  id={`course-${article.id}`}
                  onClick={() => selectArticleToRead(article.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer active:scale-[0.98] transition-all flex items-center justify-between gap-3 ${
                    isReading 
                      ? 'border-emerald-500 bg-emerald-500/5' 
                      : (isDarkMode ? 'bg-zinc-950 border-zinc-850 hover:bg-zinc-800' : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100')
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] uppercase font-mono font-semibold text-zinc-500">{article.category}</span>
                      <span className="text-[9px] text-zinc-400 font-mono">• {article.duration}</span>
                    </div>
                    <h3 className={`text-xs font-bold leading-tight ${isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>
                      {article.title}
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    {isDone ? (
                      <span className="text-emerald-500 text-xs font-bold font-mono">CLAIMED</span>
                    ) : (
                      <span className="text-amber-500 text-xs font-bold font-mono">+${article.rewardAmount.toFixed(2)}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Level summary achievement badge */}
        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/35 flex items-center justify-center font-display font-extrabold text-amber-500">
              🎓
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-200">Konnectly Academic Level</h4>
              <p className="text-[10px] text-zinc-500 font-mono">
                COMPLETED: {completedArticles.length} / {academyArticles.length} COURSES
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main active article details and quizzes (7 cols) */}
      <div id="academy-detail-window" className="lg:col-span-7">
        {activeArticle ? (
          <div className={`p-6 rounded-2xl border space-y-6 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
            
            {/* Header */}
            <div className="border-b dark:border-zinc-855 border-zinc-150 pb-3 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase font-mono text-zinc-500">{activeArticle.category}</span>
                <h2 className={`text-lg font-display font-bold leading-tight ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>{activeArticle.title}</h2>
              </div>
              <button onClick={() => setActiveArticleId(null)} className="text-xs text-zinc-400 hover:text-white">✕ Close</button>
            </div>

            {/* Reading text paragraph */}
            <div className={`text-xs md:text-sm leading-relaxed p-4 rounded-xl border font-normal border-dashed ${
              isDarkMode ? 'bg-zinc-955 border-zinc-850 text-zinc-300' : 'bg-zinc-50 border-zinc-200 text-zinc-750'
            }`}>
              <p className="indent-4 leading-normal select-text">{activeArticle.summary}</p>
            </div>

            {/* Interactive evaluation Quiz Panel */}
            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-850 space-y-4">
              <h4 className="text-xs font-bold text-amber-500 flex items-center gap-1.5 uppercase font-mono">
                <HelpCircle className="w-4 h-4 shrink-0" /> Lesson Quiz Question
              </h4>
              <p className="text-xs text-white font-semibold">{activeArticle.quiz.question}</p>

              <div className="space-y-2 pt-2">
                {activeArticle.quiz.options.map((opt, idx) => {
                  const check = selectedOption === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      id={`opt-${idx}`}
                      onClick={() => !quizSubmitted && setSelectedOption(idx)}
                      disabled={quizSubmitted && quizIsCorrect === true}
                      className={`w-full p-3 text-left text-xs rounded-xl border flex items-center justify-between transition-all ${
                        check 
                          ? 'border-emerald-500 bg-emerald-500/10 text-white font-semibold' 
                          : 'border-zinc-850 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <span>{opt}</span>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${check ? 'border-emerald-500 bg-emerald-500' : 'border-zinc-700'}`}>
                        {check && <span className="w-1.5 h-1.5 rounded-full bg-white block"></span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Status Payout Messages */}
              {payoutMsg && (
                <div id="quiz-message-node" className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                  quizIsCorrect ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25' : 'bg-rose-500/10 text-rose-500 border-rose-500/25'
                }`}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{payoutMsg}</span>
                </div>
              )}

              {/* Action Trigger Buttons */}
              <div className="pt-2 flex justify-end gap-3">
                {quizSubmitted && !quizIsCorrect && (
                  <button
                    type="button"
                    onClick={() => { setQuizSubmitted(false); setSelectedOption(null); setPayoutMsg(null); }}
                    className="px-4 py-2 text-xs font-bold bg-zinc-800 text-zinc-300 hover:bg-zinc-750 rounded-xl"
                  >
                    Retry Lesson Quiz
                  </button>
                )}

                {(!quizSubmitted || !quizIsCorrect) && (
                  <button
                    type="button"
                    id="submit-quiz-action"
                    disabled={selectedOption === null}
                    onClick={evaluateQuizAnswer}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold rounded-xl active:scale-95 transition-all outline-none"
                  >
                    Assess Quiz Answer
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className={`p-8 text-center rounded-2xl border border-dashed flex flex-col items-center justify-center h-full min-h-[300px] gap-3 ${
            isDarkMode ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-250 bg-zinc-50'
          }`}>
            <BookOpen className="w-10 h-10 text-zinc-500" />
            <div className="space-y-1">
              <h3 className={`text-sm font-bold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>Select a Class to Study</h3>
              <p className="text-xs text-zinc-500 max-w-xs">Double click any lesson inside the courses directory on the left. Fully study custom pinning and risk ratios to collect real-time cash payouts!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
