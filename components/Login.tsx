import React, { useState } from 'react';
import { User, UserRole, Gender } from '../types';
import { createInitialUser, saveUser, getUsers, getCurrentUser } from '../services/gameService';
import { ADMIN_PASSWORD } from '../constants';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  const [showAvatarSelection, setShowAvatarSelection] = useState(false);
  const [tempUser, setTempUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (isAdmin) {
      if (password === ADMIN_PASSWORD) {
        // Mock Admin User
        const adminUser: User = {
            id: 'admin',
            username: 'admin',
            fullName: 'Administrator',
            role: UserRole.ADMIN,
            currentDay: 0,
            totalScore: 0,
            completedDays: [],
            inventory: [],
            history: []
        };
        onLogin(adminUser);
      } else {
        alert("Sai mật khẩu Admin!");
      }
      setIsLoading(false);
      return;
    }

    // Student Login
    try {
        const users = await getUsers();
        const existingUser = users.find(u => u.username === username);

        if (existingUser) {
          if (!existingUser.gender) {
            // Legacy or incomplete setup
            setTempUser(existingUser);
            setShowAvatarSelection(true);
          } else {
            // Save to local as current user before proceeding
            await saveUser(existingUser);
            onLogin(existingUser);
          }
        } else {
          // In Online Mode, usually Admin creates user first.
          // But for hybrid, we allow creating new user if not found (or prompt them)
          // For now, let's assume we allow auto-registration for this demo
          const newUser = createInitialUser(username, username, UserRole.STUDENT);
          setTempUser(newUser);
          setShowAvatarSelection(true);
        }
    } catch (error) {
        console.error("Login error", error);
        alert("Có lỗi xảy ra khi kết nối máy chủ.");
    }
    setIsLoading(false);
  };

  const handleAvatarSelect = async (gender: Gender) => {
    if (tempUser) {
      setIsLoading(true);
      const updatedUser = { ...tempUser, gender };
      await saveUser(updatedUser);
      onLogin(updatedUser);
      setIsLoading(false);
    }
  };

  if (showAvatarSelection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-100 to-white flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-lg w-full text-center relative">
          {isLoading && <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10"><i className="fas fa-spinner fa-spin text-4xl text-vietinBlue"></i></div>}
          <h2 className="text-2xl font-bold text-vietinBlue mb-6">Chào mừng bạn gia nhập VietinBank Agile Journey!</h2>
          <p className="text-gray-600 mb-8">Hãy chọn nhân vật đại diện cho hành trình của bạn.</p>
          
          <div className="flex justify-center gap-8">
            <button 
              onClick={() => handleAvatarSelect(Gender.MALE)}
              className="group flex flex-col items-center p-4 border-2 border-transparent hover:border-vietinBlue rounded-xl transition-all"
            >
              <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center text-6xl mb-4 group-hover:scale-110 transition-transform">
                👨‍💼
              </div>
              <span className="font-bold text-vietinBlue">Nam</span>
            </button>

            <button 
              onClick={() => handleAvatarSelect(Gender.FEMALE)}
              className="group flex flex-col items-center p-4 border-2 border-transparent hover:border-vietinRed rounded-xl transition-all"
            >
              <div className="w-32 h-32 bg-red-100 rounded-full flex items-center justify-center text-6xl mb-4 group-hover:scale-110 transition-transform">
                👩‍💼
              </div>
              <span className="font-bold text-vietinRed">Nữ</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-vietinBlue to-blue-900">
      
      <div className="relative z-10 bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-vietinBlue">VietinBank</h1>
          <h2 className="text-xl font-semibold text-vietinRed mt-1">Agile Journey</h2>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg mb-6 text-sm text-gray-700">
            <h3 className="font-bold mb-1"><i className="fas fa-info-circle mr-1"></i> Hướng dẫn:</h3>
            <p>Hoàn thành 21 chặng thử thách để rèn luyện tư duy Agile. Trả lời câu hỏi, cam kết hành vi và suy ngẫm mỗi ngày.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 relative">
          {isLoading && (
              <div className="absolute inset-0 bg-white/70 z-20 flex items-center justify-center rounded-lg">
                  <i className="fas fa-spinner fa-spin text-3xl text-vietinBlue"></i>
              </div>
          )}
          <div className="flex rounded-lg bg-gray-100 p-1 mb-4">
            <button
              type="button"
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${!isAdmin ? 'bg-white text-vietinBlue shadow' : 'text-gray-500'}`}
              onClick={() => setIsAdmin(false)}
            >
              Học viên
            </button>
            <button
              type="button"
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${isAdmin ? 'bg-white text-vietinBlue shadow' : 'text-gray-500'}`}
              onClick={() => setIsAdmin(true)}
            >
              Quản trị (Admin)
            </button>
          </div>

          {!isAdmin ? (
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tên đăng nhập / Mã nhân viên</label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-vietinBlue focus:border-transparent outline-none"
                placeholder="Nhập tên đăng nhập..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu Quản trị</label>
              <input
                type="password"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-vietinBlue focus:border-transparent outline-none"
                placeholder="Nhập mật khẩu..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-vietinBlue hover:bg-blue-700 text-white font-bold rounded-lg transition-colors shadow-lg mt-4 disabled:opacity-70"
          >
            {isLoading ? 'Đang xử lý...' : 'Đăng Nhập'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;