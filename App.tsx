import React, { useState, useEffect } from 'react';
import { User, UserRole, DayData } from './types';
import { getCurrentUser, saveUser, logout } from './services/gameService';
import { getAllQuestions } from './constants';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import GameSequence from './components/GameSequence';
import AdminDashboard from './components/AdminDashboard';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user from local storage / API on mount
  useEffect(() => {
    const initApp = async () => {
        const storedUser = await getCurrentUser();
        if (storedUser) {
          setUser(storedUser);
        }
        setLoading(false);
    };
    initApp();
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    // saveUser is handled inside Login component or service now
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    setSelectedDay(null);
  };

  const handleDaySelect = (day: number) => {
    setSelectedDay(day);
  };

  const handleGameComplete = async (score: number, quote: string, reflection: string, behaviors: string[]) => {
    if (!user || !selectedDay) return;

    // Create history entry
    const newHistoryEntry = {
        day: selectedDay,
        date: new Date().toISOString().split('T')[0],
        score: score,
        reflection: reflection,
        behaviors: behaviors
    };

    // Update user state locally first for UI responsiveness
    const existingHistoryIndex = user.history ? user.history.findIndex(h => h.day === selectedDay) : -1;
    let updatedHistory = user.history ? [...user.history] : [];
    
    if (existingHistoryIndex >= 0) {
        updatedHistory[existingHistoryIndex] = newHistoryEntry;
    } else {
        updatedHistory.push(newHistoryEntry);
    }

    const updatedUser: User = {
      ...user,
      totalScore: user.totalScore + score,
      // Unlock next day if not already unlocked
      currentDay: Math.max(user.currentDay, selectedDay + 1),
      completedDays: [...new Set([...user.completedDays, selectedDay])],
      inventory: [...new Set([...user.inventory, quote])],
      history: updatedHistory
    };

    setUser(updatedUser);
    
    // Save to backend
    await saveUser(updatedUser);
    
    // Slight delay before going back to dashboard for effect
    setTimeout(() => {
      setSelectedDay(null);
    }, 500);
  };

  if (loading) return <div className="h-screen flex items-center justify-center text-vietinBlue"><i className="fas fa-spinner fa-spin text-4xl mr-3"></i> Đang tải dữ liệu...</div>;

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  if (user.role === UserRole.ADMIN) {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  if (selectedDay !== null) {
    const allQuestions = getAllQuestions();
    const dayQuestions = allQuestions[selectedDay];
    
    if (!dayQuestions || dayQuestions.length === 0) {
        alert("Dữ liệu chặng này đang được cập nhật.");
        setSelectedDay(null);
        return null;
    }

    const dayData: DayData = {
        day: selectedDay,
        questions: dayQuestions,
        quote: "" 
    };

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="bg-white p-4 shadow-sm flex items-center">
            <button onClick={() => setSelectedDay(null)} className="text-gray-500 hover:text-vietinBlue mr-4">
                <i className="fas fa-arrow-left text-xl"></i>
            </button>
            <h1 className="font-bold text-lg text-vietinBlue">Ngày {selectedDay}: Thử thách</h1>
        </div>
        <div className="flex-1 p-4">
            <GameSequence 
                dayData={dayData} 
                user={user} 
                onComplete={handleGameComplete}
                onBack={() => setSelectedDay(null)}
            />
        </div>
      </div>
    );
  }

  return (
    <Dashboard 
      user={user} 
      onSelectDay={handleDaySelect}
      onLogout={handleLogout}
    />
  );
};

export default App;