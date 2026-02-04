import React, { useState, useEffect, useRef } from 'react';
import { User, DayData, GameState, QuizQuestion } from '../types';
import { BEHAVIORS, QUOTES } from '../constants';
import { scoreReflection } from '../services/geminiService';
import Confetti from './Confetti';

interface GameSequenceProps {
  dayData: DayData;
  user: User;
  onComplete: (score: number, quote: string, reflection: string, behaviors: string[]) => void;
  onBack: () => void;
}

const GameSequence: React.FC<GameSequenceProps> = ({ dayData, user, onComplete, onBack }) => {
  const [gameState, setGameState] = useState<GameState>({
    currentStep: 'QUIZ',
    quizScore: 0,
    reflectionScore: 0,
    lives: 2,
    combo: 0
  });
  
  // Quiz State
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [feedback, setFeedback] = useState<'NONE' | 'CORRECT' | 'WRONG'>('NONE');
  const [showConfetti, setShowConfetti] = useState(false);
  const [quizFailed, setQuizFailed] = useState(false);

  // Reflection State
  const [reflectionText, setReflectionText] = useState('');
  const [isScoring, setIsScoring] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // --- QUIZ LOGIC ---
  useEffect(() => {
    if (gameState.currentStep === 'QUIZ' && !feedback.match(/CORRECT|WRONG/) && !quizFailed) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleAnswer(-1); // Timeout
            return 15;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState.currentStep, qIndex, feedback, quizFailed]);

  const handleAnswer = (optionIndex: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const currentQ = dayData.questions[qIndex];
    const isCorrect = optionIndex === currentQ.correctAnswerIndex;

    if (isCorrect) {
      setFeedback('CORRECT');
      const newCombo = gameState.combo + 1;
      if (newCombo >= 3) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2000);
      }
      
      setGameState(prev => ({
        ...prev,
        quizScore: prev.quizScore + 10,
        combo: newCombo
      }));
      
      setTimeout(() => {
        nextQuestion();
      }, 1500);
    } else {
      setFeedback('WRONG');
      const newLives = gameState.lives - 1;
      setGameState(prev => ({
        ...prev,
        lives: newLives,
        combo: 0
      }));

      // Vibrate effect simulation via CSS class later
      if (newLives <= 0) {
        setQuizFailed(true);
      } else {
        setTimeout(() => {
          nextQuestion();
        }, 1500);
      }
    }
  };

  const nextQuestion = () => {
    setFeedback('NONE');
    if (qIndex < dayData.questions.length - 1) {
      setQIndex(prev => prev + 1);
      setTimeLeft(15);
    } else {
      setGameState(prev => ({ ...prev, currentStep: 'CHECKLIST' }));
    }
  };

  const retryQuiz = () => {
    setQIndex(0);
    setGameState(prev => ({ ...prev, lives: 2, quizScore: 0, combo: 0 }));
    setQuizFailed(false);
    setTimeLeft(15);
    setFeedback('NONE');
  };

  // --- CHECKLIST LOGIC ---
  const [checkedBehaviors, setCheckedBehaviors] = useState<number[]>([]);
  const toggleBehavior = (idx: number) => {
    setCheckedBehaviors(prev => 
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  // --- REFLECTION LOGIC ---
  const handleReflectionSubmit = async () => {
    if (reflectionText.trim().length === 0) return;
    setIsScoring(true);
    const score = await scoreReflection(reflectionText, BEHAVIORS);
    setIsScoring(false);
    setGameState(prev => ({
      ...prev,
      reflectionScore: score,
      currentStep: 'REWARD'
    }));
  };

  // --- RENDERERS ---

  if (gameState.currentStep === 'QUIZ') {
    if (quizFailed) {
      return (
        <div className="flex flex-col items-center justify-center h-full p-6 text-center">
          <div className="text-6xl mb-4 text-gray-400">💔</div>
          <h2 className="text-2xl font-bold text-vietinRed mb-2">Thất bại!</h2>
          <p className="mb-6 text-gray-600">Bạn đã hết mạng. Hãy thử lại nhé!</p>
          <button onClick={retryQuiz} className="px-6 py-3 bg-vietinBlue text-white rounded-lg font-bold shadow hover:bg-blue-700">
            Chơi lại
          </button>
           <button onClick={onBack} className="mt-4 text-gray-500 underline">Về trang chủ</button>
        </div>
      );
    }

    const currentQ = dayData.questions[qIndex];
    return (
      <div className="max-w-2xl mx-auto w-full relative">
        <Confetti active={showConfetti} />
        
        {/* Header: Lives & Timer */}
        <div className="flex justify-between items-center mb-6">
            <div className="flex gap-1 text-2xl text-red-500">
                {[...Array(2)].map((_, i) => (
                    <i key={i} className={`fas fa-heart ${i < gameState.lives ? '' : 'opacity-20'}`}></i>
                ))}
            </div>
            <div className="flex-1 mx-4">
                <div className="h-4 bg-gray-200 rounded-full overflow-hidden border border-gray-300">
                    <div 
                        className={`h-full transition-all duration-1000 linear ${timeLeft < 5 ? 'bg-red-500' : 'bg-vietinBlue'}`}
                        style={{ width: `${(timeLeft / 15) * 100}%` }}
                    ></div>
                </div>
            </div>
            <div className="font-mono text-xl font-bold w-8 text-right">{timeLeft}</div>
        </div>

        {/* Question Card */}
        <div className={`
            bg-white rounded-2xl shadow-xl p-8 min-h-[300px] flex flex-col justify-center items-center text-center
            transition-all duration-300 border-4
            ${feedback === 'CORRECT' ? 'border-green-500 scale-105' : feedback === 'WRONG' ? 'border-red-500 animate-shake' : 'border-white'}
        `}>
             <h3 className="text-xl font-semibold text-gray-800 mb-8">{currentQ.question}</h3>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {currentQ.options.map((opt, idx) => (
                    <button
                        key={idx}
                        disabled={feedback !== 'NONE'}
                        onClick={() => handleAnswer(idx)}
                        className={`
                            p-4 rounded-xl border-2 text-left transition-all font-medium
                            ${feedback === 'NONE' 
                                ? 'border-blue-100 hover:border-vietinBlue hover:bg-blue-50 text-gray-700' 
                                : idx === currentQ.correctAnswerIndex 
                                    ? 'bg-green-100 border-green-500 text-green-800'
                                    : 'opacity-50'
                            }
                            ${feedback === 'WRONG' && idx !== currentQ.correctAnswerIndex ? 'bg-red-50 border-red-200' : ''}
                        `}
                    >
                        <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span> {opt}
                    </button>
                ))}
             </div>
        </div>
        <div className="text-center mt-4 text-gray-500">Câu {qIndex + 1} / 5</div>
      </div>
    );
  }

  if (gameState.currentStep === 'CHECKLIST') {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-6 flex flex-col h-[80vh]">
        <h2 className="text-2xl font-bold text-vietinBlue mb-2 text-center">Cam kết hành vi</h2>
        <p className="text-center text-gray-600 mb-6">Hãy chọn những hành vi bạn cam kết thực hiện hôm nay</p>
        
        <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
            {BEHAVIORS.map((behavior, idx) => (
                <div 
                    key={idx} 
                    onClick={() => toggleBehavior(idx)}
                    className={`
                        p-4 rounded-lg border-l-4 cursor-pointer transition-all flex items-start gap-3
                        ${checkedBehaviors.includes(idx) ? 'bg-blue-50 border-vietinBlue shadow-sm' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'}
                    `}
                >
                    <div className={`
                        mt-1 w-6 h-6 rounded border-2 flex items-center justify-center shrink-0
                        ${checkedBehaviors.includes(idx) ? 'bg-vietinBlue border-vietinBlue text-white' : 'border-gray-400'}
                    `}>
                        {checkedBehaviors.includes(idx) && <i className="fas fa-check text-sm"></i>}
                    </div>
                    <span className="text-gray-800">{behavior}</span>
                </div>
            ))}
        </div>
        
        <div className="mt-6 pt-4 border-t text-center">
            <button 
                onClick={() => {
                    if (dayData.day === 1) {
                        // Skip Reflection for Day 1
                        setGameState(prev => ({ ...prev, currentStep: 'REWARD', reflectionScore: 0 }));
                    } else {
                        setGameState(prev => ({ ...prev, currentStep: 'REFLECTION' }));
                    }
                }}
                className="px-8 py-3 bg-vietinRed text-white font-bold rounded-lg shadow-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={checkedBehaviors.length === 0}
            >
                {dayData.day === 1 ? 'Hoàn thành' : 'Tiếp tục'} <i className="fas fa-arrow-right ml-2"></i>
            </button>
        </div>
      </div>
    );
  }

  if (gameState.currentStep === 'REFLECTION') {
    // Determine previous day
    const previousDay = dayData.day - 1;
    // Find history for previous day
    const previousHistory = user.history?.find(h => h.day === previousDay);
    const previousBehaviors = previousHistory?.behaviors || [];

    return (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-vietinBlue mb-4 text-center">Ghi nhận & Suy ngẫm</h2>
            
            {dayData.day > 1 && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
                    <h4 className="font-bold text-orange-800 mb-2">Cam kết Ngày {previousDay}:</h4>
                    {previousBehaviors.length > 0 ? (
                        <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                            {previousBehaviors.map((behavior, idx) => (
                                <li key={idx}>{behavior}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-500 italic">Không tìm thấy dữ liệu cam kết của ngày trước.</p>
                    )}
                </div>
            )}

            <label className="block text-gray-700 font-medium mb-2">
                Bài học rút ra hoặc kết quả thực hành của bạn hôm nay:
            </label>
            <textarea
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                className="w-full h-40 p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-vietinBlue focus:border-transparent outline-none resize-none mb-6"
                placeholder="Chia sẻ ngắn gọn về trải nghiệm của bạn..."
            ></textarea>

            {isScoring ? (
                <div className="text-center text-vietinBlue">
                    <i className="fas fa-circle-notch fa-spin text-3xl mb-2"></i>
                    <p>AI đang chấm điểm...</p>
                </div>
            ) : (
                <button 
                    onClick={handleReflectionSubmit}
                    className="w-full py-3 bg-vietinBlue text-white font-bold rounded-lg shadow hover:bg-blue-700"
                >
                    Hoàn thành chặng
                </button>
            )}
        </div>
    );
  }

  // REWARD STEP
  const totalScore = gameState.quizScore + gameState.reflectionScore;
  const quote = QUOTES[dayData.day % QUOTES.length];
  
  // Map indices to text
  const committedBehaviorsText = checkedBehaviors.map(idx => BEHAVIORS[idx]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Confetti active={true} />
        <h2 className="text-4xl font-bold text-vietinRed mb-2 animate-bounce">Chúc mừng!</h2>
        <p className="text-xl text-gray-600 mb-8">Bạn đã hoàn thành Ngày {dayData.day}</p>

        <div className="grid grid-cols-2 gap-8 mb-8 w-full max-w-md">
            <div className="bg-white p-4 rounded-xl shadow text-center">
                <div className="text-gray-500 text-sm">Điểm Quiz</div>
                <div className="text-3xl font-bold text-vietinBlue">{gameState.quizScore}</div>
            </div>
            {dayData.day > 1 && (
                <div className="bg-white p-4 rounded-xl shadow text-center">
                    <div className="text-gray-500 text-sm">Điểm Reflection (AI)</div>
                    <div className="text-3xl font-bold text-green-600">{gameState.reflectionScore}</div>
                </div>
            )}
            {dayData.day === 1 && (
                <div className="bg-white p-4 rounded-xl shadow text-center opacity-70">
                    <div className="text-gray-500 text-sm">Điểm Reflection</div>
                    <div className="text-xl font-bold text-gray-400 mt-2">--</div>
                    <div className="text-xs text-gray-400">(Mở từ ngày 2)</div>
                </div>
            )}
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-700 p-1 rounded-xl shadow-2xl mb-8 transform hover:rotate-1 transition-transform cursor-pointer max-w-sm w-full">
            <div className="bg-white p-6 rounded-lg h-full flex flex-col items-center text-center">
                <i className="fas fa-quote-left text-3xl text-gray-300 mb-4"></i>
                <p className="font-serif text-xl text-gray-800 italic mb-4">{quote}</p>
                <div className="mt-auto pt-4 border-t border-gray-100 w-full">
                    <span className="text-xs font-bold text-vietinBlue uppercase tracking-wider">Agile Principle</span>
                </div>
            </div>
        </div>

        <div className="flex gap-4">
             <button 
                onClick={() => onBack()}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
            >
                Xem lại
            </button>
            <button 
                onClick={() => onComplete(totalScore, quote, reflectionText, committedBehaviorsText)}
                className="px-8 py-2 bg-vietinRed text-white font-bold rounded-lg shadow hover:bg-red-700"
            >
                Tiếp tục hành trình
            </button>
        </div>
    </div>
  );
};

export default GameSequence;