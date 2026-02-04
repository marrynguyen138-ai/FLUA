import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { getUsers, importUsers, resetAllData, exportUsersToCSV, saveUser, createInitialUser, downloadUserImportTemplate, deleteUser, getApiUrl } from '../services/gameService';
import { ADMIN_PASSWORD, DEFAULT_API_URL } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'USERS' | 'CONFIG' | 'STATS' | 'RESET'>('USERS');
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const currentApiUrl = getApiUrl();
  
  // Manual User Input State
  const [newUsername, setNewUsername] = useState('');
  const [newFullName, setNewFullName] = useState('');

  // Custom Modal States
  const [deleteModal, setDeleteModal] = useState<{isOpen: boolean, userId: string, username: string}>({ isOpen: false, userId: '', username: '' });
  const [resetModal, setResetModal] = useState(false);
  const [resetPassword, setResetPassword] = useState('');

  // Load users on mount and when tab changes to USERS
  useEffect(() => {
    if (activeTab === 'USERS' || activeTab === 'STATS') {
        refreshUserList();
    }
  }, [activeTab]);

  const refreshUserList = async () => {
      setIsLoading(true);
      const allUsers = await getUsers();
      setUsers(allUsers.filter(u => u.role !== UserRole.ADMIN));
      setIsLoading(false);
  };

  // Stats Data Calculation
  const todayDate = new Date().toISOString().split('T')[0];
  const activeUsersCount = users.filter(u => u.currentDay > 1 || u.totalScore > 0).length;
  const usersActiveToday = users.filter(u => u.history?.some(h => h.date === todayDate)).length;
  const behaviorsCommittedToday = users.reduce((total, u) => {
    const todayEntry = u.history?.find(h => h.date === todayDate);
    return total + (todayEntry ? todayEntry.behaviors.length : 0);
  }, 0);
  const totalBehaviorsAllTime = users.reduce((sum, u) => {
    const userTotal = u.history?.reduce((hSum, h) => hSum + h.behaviors.length, 0) || 0;
    return sum + userTotal;
  }, 0);
  const topUsers = [...users].sort((a, b) => b.totalScore - a.totalScore).slice(0, 5);
  const completedCounts = users.reduce((acc: any, user) => {
    const day = user.currentDay - 1;
    acc[day] = (acc[day] || 0) + 1;
    return acc;
  }, {});
  const chartData = Object.keys(completedCounts).map(day => ({
    name: `Day ${day}`,
    users: completedCounts[day]
  }));

  const handleDownloadTemplate = () => {
      downloadUserImportTemplate();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
        const data = evt.target?.result;
        let newUsersData: any[] = [];

        // Check for SheetJS
        if ((window as any).XLSX) {
            const XLSX = (window as any).XLSX;
            const workbook = XLSX.read(data, { type: 'binary' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });
            for (let i = 1; i < jsonData.length; i++) {
                const row = jsonData[i] as any[];
                if (row && row.length >= 2) {
                    newUsersData.push({
                        username: row[0],
                        fullName: row[1]
                    });
                }
            }
        } else {
            const text = data as string;
            const lines = text.split('\n');
            for(let i = 1; i < lines.length; i++) {
                const line = lines[i].trim();
                if (line) {
                    const parts = line.split(',');
                    if (parts.length >= 2) {
                        newUsersData.push({ 
                            username: parts[0].trim(), 
                            fullName: parts[1].trim() 
                        });
                    }
                }
            }
        }

        if (newUsersData.length > 0) {
            setIsLoading(true);
            await importUsers(newUsersData);
            await refreshUserList();
            setIsLoading(false);
            alert(`Đã import thành công ${newUsersData.length} học viên!`);
        } else {
            alert("File không đúng định dạng hoặc không có dữ liệu. Hãy sử dụng file mẫu.");
        }
    };

    if ((window as any).XLSX) {
         reader.readAsBinaryString(file);
    } else {
         reader.readAsText(file);
    }
  };

  const handleManualAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newUsername.trim() && newFullName.trim()) {
        setIsLoading(true);
        const newUser = createInitialUser(newUsername.trim(), newFullName.trim(), UserRole.STUDENT);
        await saveUser(newUser);
        await refreshUserList();
        setNewUsername('');
        setNewFullName('');
        setIsLoading(false);
        alert("Đã thêm học viên thành công!");
    }
  };

  // --- Modal Logic ---

  const handleOpenDeleteModal = (e: React.MouseEvent, userId: string, username: string) => {
    e.stopPropagation();
    setDeleteModal({ isOpen: true, userId, username });
  };

  const handleConfirmDelete = async () => {
    setIsLoading(true);
    const updatedUsersList = await deleteUser(deleteModal.userId);
    setUsers(updatedUsersList.filter(u => u.role !== UserRole.ADMIN));
    setDeleteModal({ isOpen: false, userId: '', username: '' });
    setIsLoading(false);
  };

  const handleCloseDeleteModal = () => {
    setDeleteModal({ isOpen: false, userId: '', username: '' });
  };

  const handleOpenResetModal = () => {
    setResetModal(true);
    setResetPassword('');
  };

  const handleConfirmReset = async () => {
    if (resetPassword === ADMIN_PASSWORD) {
        setIsLoading(true);
        await resetAllData();
        setUsers([]);
        setResetModal(false);
        setIsLoading(false);
        alert("Hệ thống đã được reset thành công!");
    } else {
        alert("Mật khẩu không đúng!");
    }
  };

  const handleCloseResetModal = () => {
      setResetModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex relative">
        {/* Sidebar */}
        <div className="w-64 bg-vietinBlue text-white flex flex-col">
            <div className="p-6 font-bold text-xl border-b border-blue-800">Admin Panel</div>
            <nav className="flex-1 p-4 space-y-2">
                <button onClick={() => setActiveTab('USERS')} className={`w-full text-left p-3 rounded hover:bg-blue-700 ${activeTab === 'USERS' ? 'bg-blue-800' : ''}`}>
                    <i className="fas fa-users mr-2"></i> Quản lý User
                </button>
                <button onClick={() => setActiveTab('STATS')} className={`w-full text-left p-3 rounded hover:bg-blue-700 ${activeTab === 'STATS' ? 'bg-blue-800' : ''}`}>
                    <i className="fas fa-chart-bar mr-2"></i> Báo cáo
                </button>
                <button onClick={() => setActiveTab('CONFIG')} className={`w-full text-left p-3 rounded hover:bg-blue-700 ${activeTab === 'CONFIG' ? 'bg-blue-800' : ''}`}>
                    <i className="fas fa-cogs mr-2"></i> Cấu hình
                </button>
                <button onClick={() => setActiveTab('RESET')} className={`w-full text-left p-3 rounded hover:bg-blue-700 ${activeTab === 'RESET' ? 'bg-blue-800' : ''}`}>
                    <i className="fas fa-sync-alt mr-2"></i> Refresh Game
                </button>
            </nav>
            <div className="p-4 border-t border-blue-800">
                <button onClick={onLogout} className="w-full text-center p-2 bg-red-600 rounded hover:bg-red-700">Đăng xuất</button>
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-8 overflow-y-auto relative">
             {isLoading && (
                <div className="absolute inset-0 bg-white bg-opacity-75 z-50 flex flex-col items-center justify-center">
                    <i className="fas fa-spinner fa-spin text-4xl text-vietinBlue mb-2"></i>
                    <p className="text-gray-600 font-semibold">Đang đồng bộ dữ liệu...</p>
                </div>
            )}

            {activeTab === 'USERS' && (
                <div className="space-y-6">
                    {/* Add Manual */}
                    <div className="bg-white p-6 rounded shadow">
                        <h2 className="text-xl font-bold mb-4">Thêm học viên thủ công</h2>
                        <form onSubmit={handleManualAddUser} className="flex gap-4 items-end">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Username / MNV</label>
                                <input 
                                    type="text" 
                                    required
                                    value={newUsername}
                                    onChange={(e) => setNewUsername(e.target.value)}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" 
                                    placeholder="VD: 100123"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Họ và Tên</label>
                                <input 
                                    type="text" 
                                    required
                                    value={newFullName}
                                    onChange={(e) => setNewFullName(e.target.value)}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" 
                                    placeholder="VD: Nguyễn Văn A"
                                />
                            </div>
                            <button type="submit" className="bg-vietinBlue text-white px-4 py-2 rounded shadow hover:bg-blue-700">
                                <i className="fas fa-plus mr-1"></i> Thêm
                            </button>
                        </form>
                    </div>

                    {/* List */}
                    <div className="bg-white p-6 rounded shadow">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">Danh sách học viên</h2>
                            <div className="flex gap-2">
                                 <button onClick={handleDownloadTemplate} className="bg-blue-500 text-white px-4 py-2 rounded shadow hover:bg-blue-600">
                                    <i className="fas fa-download mr-1"></i> Tải file mẫu
                                </button>
                                 <button onClick={exportUsersToCSV} className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700">
                                    <i className="fas fa-file-excel mr-1"></i> Xuất Báo Cáo
                                </button>
                                <label className="bg-gray-100 text-gray-700 px-4 py-2 rounded cursor-pointer border hover:bg-gray-200">
                                    <i className="fas fa-upload mr-1"></i> Import Excel/CSV
                                    <input type="file" onChange={handleFileUpload} className="hidden" accept=".csv, .xlsx, .xls" />
                                </label>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50">
                                    <tr className="border-b">
                                        <th className="p-3">Username</th>
                                        <th className="p-3">Họ Tên</th>
                                        <th className="p-3">Chặng hiện tại</th>
                                        <th className="p-3">Điểm tổng</th>
                                        <th className="p-3 text-right">Hành động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(u => (
                                        <tr key={u.id} className="border-b hover:bg-gray-50">
                                            <td className="p-3 font-medium">{u.username}</td>
                                            <td className="p-3">{u.fullName}</td>
                                            <td className="p-3">Ngày {u.currentDay}</td>
                                            <td className="p-3 font-bold text-vietinRed">{u.totalScore}</td>
                                            <td className="p-3 text-right">
                                                <button 
                                                    type="button"
                                                    onClick={(e) => handleOpenDeleteModal(e, u.id, u.username)}
                                                    className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-full transition-colors group relative"
                                                    title="Xóa học viên"
                                                >
                                                    <i className="fas fa-trash-alt"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {users.length === 0 && (
                                        <tr><td colSpan={5} className="p-4 text-center text-gray-500">Chưa có dữ liệu</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Stats Tab */}
            {activeTab === 'STATS' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-4 gap-4">
                        <div className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
                            <div className="text-gray-500 text-xs font-bold uppercase">Số User Active</div>
                            <div className="text-2xl font-bold">{activeUsersCount}</div>
                        </div>
                        <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
                            <div className="text-gray-500 text-xs font-bold uppercase">Học viên hôm nay</div>
                            <div className="text-2xl font-bold">{usersActiveToday}</div>
                        </div>
                        <div className="bg-white p-4 rounded shadow border-l-4 border-yellow-500">
                            <div className="text-gray-500 text-xs font-bold uppercase">Tổng hành vi (Hôm nay)</div>
                            <div className="text-2xl font-bold">{behaviorsCommittedToday}</div>
                        </div>
                        <div className="bg-white p-4 rounded shadow border-l-4 border-red-500">
                            <div className="text-gray-500 text-xs font-bold uppercase">Tổng hành vi (Lũy kế)</div>
                            <div className="text-2xl font-bold">{totalBehaviorsAllTime}</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded shadow">
                            <h2 className="text-xl font-bold mb-4 text-vietinBlue">Top 5 Học viên xuất sắc</h2>
                            <ul className="space-y-3">
                                {topUsers.map((u, idx) => (
                                    <li key={u.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                                        <div className="flex items-center gap-3">
                                            <div className={`
                                                w-8 h-8 rounded-full flex items-center justify-center font-bold text-white
                                                ${idx === 0 ? 'bg-yellow-400' : idx === 1 ? 'bg-gray-400' : idx === 2 ? 'bg-orange-400' : 'bg-blue-200'}
                                            `}>
                                                {idx + 1}
                                            </div>
                                            <div>
                                                <div className="font-bold">{u.fullName}</div>
                                                <div className="text-xs text-gray-500">@{u.username}</div>
                                            </div>
                                        </div>
                                        <div className="font-bold text-vietinRed">{u.totalScore} pts</div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="bg-white p-6 rounded shadow h-80">
                            <h2 className="text-xl font-bold mb-4 text-vietinBlue">Phân bổ tiến độ</h2>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="users" fill="#0054A6" name="Users Completed" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {/* Config Tab */}
            {activeTab === 'CONFIG' && (
                 <div className="bg-white p-6 rounded shadow">
                    <h2 className="text-xl font-bold mb-4">Cấu hình hệ thống</h2>
                    
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded text-sm text-green-800">
                        <i className="fas fa-check-circle mr-2"></i>
                        <strong>Hệ thống Online:</strong> Dữ liệu đang được đồng bộ hóa thông qua Google Apps Script.
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Google Apps Script API URL (Read-only)</label>
                            <input 
                                type="text" 
                                value={currentApiUrl || "Chưa cấu hình"} 
                                disabled
                                className="w-full border p-2 rounded bg-gray-100 text-gray-500 cursor-not-allowed" 
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                * URL này được cấu hình cứng trong mã nguồn (file <code>constants.ts</code>) để đảm bảo mọi thiết bị truy cập cùng một nguồn dữ liệu.
                            </p>
                        </div>
                    </div>
                 </div>
            )}

            {/* Reset Tab */}
            {activeTab === 'RESET' && (
                <div className="bg-white p-6 rounded shadow text-center">
                    <h2 className="text-xl font-bold text-red-600 mb-4">Nguy hiểm!</h2>
                    <p className="mb-4">Hành động này sẽ xóa toàn bộ dữ liệu người chơi và đưa hệ thống về trạng thái ban đầu.</p>
                    <button onClick={handleOpenResetModal} className="bg-red-600 text-white px-8 py-3 rounded font-bold shadow hover:bg-red-800">
                        RESET TOÀN BỘ HỆ THỐNG
                    </button>
                </div>
            )}
        </div>

        {/* --- Custom Modals --- */}
        {deleteModal.isOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6 animate-fade-in-up">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Xóa Học Viên?</h3>
                    <p className="text-gray-600 mb-6">
                        Bạn có chắc chắn muốn xóa học viên <span className="font-bold text-vietinBlue">{deleteModal.username}</span>? 
                        <br/><span className="text-red-500 text-sm mt-2 block">Hành động này không thể hoàn tác.</span>
                    </p>
                    <div className="flex justify-end gap-3">
                        <button onClick={handleCloseDeleteModal} className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50">Hủy bỏ</button>
                        <button onClick={handleConfirmDelete} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-bold">Xóa ngay</button>
                    </div>
                </div>
            </div>
        )}

        {resetModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6 animate-fade-in-up">
                    <h3 className="text-xl font-bold text-red-600 mb-4"><i className="fas fa-exclamation-triangle mr-2"></i>Reset Hệ Thống</h3>
                    <p className="text-gray-600 mb-4">Nhập mật khẩu Admin để xác nhận xóa toàn bộ dữ liệu.</p>
                    <input type="password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} placeholder="Nhập mật khẩu..." className="w-full border border-gray-300 p-2 rounded mb-6 focus:ring-2 focus:ring-red-500 outline-none" autoFocus />
                    <div className="flex justify-end gap-3">
                        <button onClick={handleCloseResetModal} className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50">Hủy bỏ</button>
                        <button onClick={handleConfirmReset} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-bold">Xác nhận Reset</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default AdminDashboard;