import React, { useState, useEffect } from 'react';
import { User, Gender, UserRole } from '../types';
import { TOTAL_DAYS } from '../constants';
import { getUsers } from '../services/gameService';

interface DashboardProps {
  user: User;
  onSelectDay: (day: number) => void;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onSelectDay, onLogout }) => {
  const [showCollection, setShowCollection] = useState(false);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const avatarEmoji = user.gender === Gender.FEMALE ? '👩‍💼' : '👨‍💼';

  useEffect(() => {
    const fetchLeaderboard = async () => {
        const allUsers = await getUsers();
        const usersOnly = allUsers.filter(u => u.role !== UserRole.ADMIN);
        
        // Sort by score (desc), then day (desc)
        const sorted = usersOnly.sort((a, b) => {
            if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
            return b.currentDay - a.currentDay;
        });
        setLeaderboard(sorted);
    };

    fetchLeaderboard();
    
    // Poll for updates every 10 seconds to sync with server
    const interval = setInterval(fetchLeaderboard, 10000);
    return () => clearInterval(interval);
  }, [user.totalScore]); 

  const myRank = leaderboard.findIndex(u => u.id === user.id) + 1;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-20">
            <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl border-2 border-vietinBlue">
                        {avatarEmoji}
                    </div>
                    <div>
                        <h1 className="font-bold text-gray-800">{user.fullName}</h1>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-bold">
                                Rank #{myRank > 0 ? myRank : '-'}
                            </span>
                            <span>Chiến binh Agile</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                     <div className="text-right hidden sm:block">
                        <div className="text-xs text-gray-500">Tổng điểm</div>
                        <div className="font-bold text-vietinRed text-xl">{user.totalScore}</div>
                     </div>
                     <button onClick={onLogout} className="text-gray-500 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50">
                        <i className="fas fa-sign-out-alt text-xl"></i>
                     </button>
                </div>
            </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 py-8">
            {/* Stats Cards Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-vietinBlue">
                    <div className="text-gray-500 text-xs uppercase font-bold">Hoàn thành</div>
                    <div className="text-2xl font-bold text-gray-800">{user.currentDay - 1}/{TOTAL_DAYS}</div>
                </div>
                
                <div 
                    className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-vietinRed cursor-pointer hover:bg-gray-50 transition-colors group relative"
                    onClick={() => setShowCollection(true)}
                >
                     <div className="text-gray-500 text-xs uppercase font-bold">Bộ sưu tập</div>
                    <div className="text-2xl font-bold text-gray-800">{user.inventory.length} thẻ</div>
                    <div className="absolute top-4 right-4 text-gray-300 group-hover:text-vietinRed transition-colors">
                        <i className="fas fa-folder-open"></i>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-yellow-500">
                     <div className="text-gray-500 text-xs uppercase font-bold">Điểm số</div>
                    <div className="text-2xl font-bold text-gray-800">{user.totalScore}</div>
                </div>

                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-green-500">
                     <div className="text-gray-500 text-xs uppercase font-bold">Thứ hạng</div>
                    <div className="text-2xl font-bold text-gray-800">#{myRank > 0 ? myRank : '-'}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content: Timeline (Left 2/3) */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-vietinBlue flex items-center">
                                <i className="fas fa-map-signs mr-2"></i> Lộ trình 21 Ngày
                            </h3>
                            <span className="text-sm text-gray-500 italic">Hành trình vạn dặm bắt đầu từ bước chân đầu tiên</span>
                        </div>
                        
                        <div className="relative pt-4 pb-8">
                            {/* Connecting Line */}
                            <div className="absolute left-4 top-8 bottom-8 w-1 bg-gray-100 rounded-full z-0 md:left-1/2 md:-ml-0.5"></div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 relative z-10">
                                {[...Array(TOTAL_DAYS)].map((_, index) => {
                                    const day = index + 1;
                                    const isCompleted = user.completedDays.includes(day);
                                    const isCurrent = user.currentDay === day;
                                    const isLocked = day > user.currentDay;
                                    const isLeft = day % 2 !== 0; // For Zigzag layout on desktop

                                    return (
                                        <div 
                                            key={day} 
                                            className={`
                                                flex items-center gap-4 md:flex-col md:items-center relative
                                                ${isLeft ? 'md:items-end md:text-right md:pr-8' : 'md:col-start-2 md:items-start md:text-left md:pl-8'}
                                            `}
                                        >
                                            <div className="absolute left-4 top-1/2 -mt-1 w-2 h-2 rounded-full bg-gray-300 md:hidden"></div>

                                            <button
                                                onClick={() => !isLocked && onSelectDay(day)}
                                                disabled={isLocked}
                                                className={`
                                                    w-16 h-16 rounded-full flex shrink-0 items-center justify-center text-xl font-bold shadow-lg transition-all transform z-10 relative
                                                    ${isCompleted ? 'bg-green-500 text-white hover:scale-105 ring-4 ring-green-100' : ''}
                                                    ${isCurrent ? 'bg-white border-4 border-vietinRed text-vietinRed animate-pulse scale-110 shadow-vietinRed/30' : ''}
                                                    ${isLocked ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-2 border-gray-200' : ''}
                                                    ${!isLocked && !isCompleted && !isCurrent ? 'bg-white border-4 border-vietinBlue text-vietinBlue hover:scale-110 hover:shadow-xl' : ''}
                                                `}
                                            >
                                                {isLocked ? <i className="fas fa-lock text-sm"></i> : day}
                                                
                                                {isCurrent && (
                                                    <div className="absolute -top-10 md:-top-10 left-1/2 transform -translate-x-1/2 bg-vietinRed text-white text-[10px] px-2 py-1 rounded shadow whitespace-nowrap animate-bounce">
                                                        Tiếp theo
                                                        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 border-l-4 border-r-4 border-t-4 border-transparent border-t-vietinRed"></div>
                                                    </div>
                                                )}
                                            </button>

                                            <div className="md:mt-2">
                                                <div className={`text-sm font-bold ${isLocked ? 'text-gray-400' : 'text-gray-800'}`}>Ngày {day}</div>
                                                <div className="text-xs text-gray-500">
                                                    {isCompleted ? 'Hoàn thành' : isLocked ? 'Chưa mở' : 'Sẵn sàng'}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar: Leaderboard (Right 1/3) */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
                        <h3 className="font-bold text-gray-800 mb-6 flex items-center border-b pb-4">
                            <i className="fas fa-crown text-yellow-500 mr-2 text-xl"></i> 
                            Bảng Vàng Thành Tích
                        </h3>
                        
                        <div className="space-y-4">
                            {leaderboard.length === 0 ? <p className="text-gray-500 italic text-center">Đang tải bảng xếp hạng...</p> : leaderboard.slice(0, 10).map((u, index) => {
                                const rank = index + 1;
                                const isMe = u.id === user.id;
                                let medalColor = 'text-gray-400';
                                if (rank === 1) medalColor = 'text-yellow-400';
                                if (rank === 2) medalColor = 'text-gray-400'; 
                                if (rank === 3) medalColor = 'text-amber-600';

                                return (
                                    <div 
                                        key={u.id} 
                                        className={`
                                            flex items-center justify-between p-3 rounded-xl transition-all
                                            ${isMe ? 'bg-blue-50 border border-blue-200 shadow-sm transform scale-105' : 'hover:bg-gray-50 border border-transparent'}
                                        `}
                                    >
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className={`
                                                w-8 h-8 flex items-center justify-center font-bold rounded-full shrink-0
                                                ${rank <= 3 ? `bg-white shadow ${medalColor}` : 'bg-gray-100 text-gray-500 text-sm'}
                                            `}>
                                                {rank <= 3 ? <i className="fas fa-medal"></i> : rank}
                                            </div>
                                            <div className="min-w-0">
                                                <div className={`font-bold text-sm truncate ${isMe ? 'text-vietinBlue' : 'text-gray-700'}`}>
                                                    {u.fullName} {isMe && '(Bạn)'}
                                                </div>
                                                <div className="text-xs text-gray-500 truncate">Ngày {u.currentDay}</div>
                                            </div>
                                        </div>
                                        <div className="font-bold text-vietinRed whitespace-nowrap">
                                            {u.totalScore} <span className="text-[10px] text-gray-400 font-normal">pts</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        
                        {myRank > 10 && (
                            <>
                                <div className="flex justify-center my-2">
                                    <i className="fas fa-ellipsis-v text-gray-300"></i>
                                </div>
                                <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50 border border-blue-200 shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 flex items-center justify-center font-bold rounded-full bg-white text-gray-500 shadow text-sm">
                                            {myRank}
                                        </div>
                                        <div>
                                            <div className="font-bold text-sm text-vietinBlue">{user.fullName} (Bạn)</div>
                                            <div className="text-xs text-gray-500">Ngày {user.currentDay}</div>
                                        </div>
                                    </div>
                                    <div className="font-bold text-vietinRed">
                                        {user.totalScore} <span className="text-[10px] text-gray-400 font-normal">pts</span>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>

        {showCollection && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm" onClick={() => setShowCollection(false)}>
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
                    <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-2xl">
                        <div className="flex items-center gap-2">
                             <i className="fas fa-layer-group text-vietinBlue"></i>
                             <h3 className="text-xl font-bold text-gray-800">Bộ sưu tập thẻ bài</h3>
                        </div>
                        <button onClick={() => setShowCollection(false)} className="text-gray-400 hover:text-red-500 text-2xl transition-colors">
                            <i className="fas fa-times-circle"></i>
                        </button>
                    </div>
                    <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 bg-gray-100">
                        {user.inventory.length === 0 ? (
                            <div className="col-span-full flex flex-col items-center justify-center py-12 text-gray-400">
                                <i className="fas fa-box-open text-6xl mb-4"></i>
                                <p className="text-lg">Bạn chưa sưu tập được thẻ nào.</p>
                                <p className="text-sm">Hãy hoàn thành các chặng để nhận thẻ!</p>
                            </div>
                        ) : (
                            user.inventory.map((q, i) => (
                                <div key={i} className="bg-white p-1 rounded-xl shadow-lg transform hover:-translate-y-1 transition-transform duration-300">
                                    <div className="bg-gradient-to-br from-blue-600 to-blue-800 h-full p-6 rounded-lg text-white flex flex-col items-center text-center relative overflow-hidden">
                                         <div className="absolute top-0 right-0 p-2 opacity-10">
                                             <i className="fas fa-quote-right text-6xl"></i>
                                         </div>
                                         <i className="fas fa-quote-left text-2xl text-blue-300 mb-3 self-start"></i>
                                         <p className="font-serif italic mb-4 flex-grow flex items-center justify-center text-sm md:text-base leading-relaxed">
                                            "{q}"
                                         </p>
                                         <div className="mt-auto pt-3 border-t border-blue-400/30 w-full">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-200">VietinBank Agile</span>
                                         </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default Dashboard;