import { User, UserRole, ApiResponse } from '../types';
import { DEFAULT_API_URL } from '../constants';

const USERS_KEY = 'vietin_agile_users';
const CURRENT_USER_ID_KEY = 'vietin_agile_current_user_id';

// --- CONFIGURATION ---
// We enforce DEFAULT_API_URL from constants.ts to ensure all devices connect to the same Google Sheet.
export const getApiUrl = (): string => {
    return DEFAULT_API_URL;
};

// --- HELPER FOR API CALLS ---
const callApi = async (action: string, payload: any = {}): Promise<ApiResponse<any>> => {
    const url = getApiUrl();
    if (!url) return { success: false, message: "No API URL configured in constants.ts" };

    try {
        const response = await fetch(url, {
            method: 'POST',
            body: JSON.stringify({ action, ...payload }),
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("API Call Error:", error);
        return { success: false, message: "Network error" };
    }
};

// --- CORE SERVICES (HYBRID: ONLINE FIRST, OFFLINE FALLBACK) ---

// 1. GET ALL USERS (Used for Admin & Leaderboard)
export const getUsers = async (): Promise<User[]> => {
    const apiUrl = getApiUrl();
    if (apiUrl) {
        const res = await callApi('GET_USERS');
        if (res.success && Array.isArray(res.data)) {
            // Also update local cache for offline fallback availability
            localStorage.setItem(USERS_KEY, JSON.stringify(res.data));
            return res.data;
        }
    }
    
    // Fallback Offline
    return getUsersOffline();
};

// 2. SAVE / UPDATE USER (Progress or New User)
export const saveUser = async (user: User): Promise<void> => {
    const apiUrl = getApiUrl();
    
    // Always save to local for cache/immediacy
    const localUsers = getUsersOffline(); 
    const index = localUsers.findIndex(u => u.id === user.id);
    if (index >= 0) localUsers[index] = user;
    else localUsers.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(localUsers));
    localStorage.setItem(CURRENT_USER_ID_KEY, user.id);

    // Sync to Cloud
    if (apiUrl) {
        await callApi('SAVE_USER', { user });
    }
};

// 3. LOGIN / GET CURRENT USER
export const getCurrentUser = async (): Promise<User | null> => {
    const id = localStorage.getItem(CURRENT_USER_ID_KEY);
    if (!id) return null;

    const apiUrl = getApiUrl();
    if (apiUrl) {
        // Try to fetch latest data from server
        try {
            const res = await callApi('GET_USER', { id });
            if (res.success && res.data) {
                 return res.data;
            }
        } catch(e) {
            console.warn("Could not fetch user from cloud, using local");
        }
    }

    const localUsers = getUsersOffline();
    return localUsers.find(u => u.id === id) || null;
};

// 4. DELETE USER
export const deleteUser = async (userId: string): Promise<User[]> => {
    const apiUrl = getApiUrl();
    
    // Local delete
    const localUsers = getUsersOffline();
    const newLocalUsers = localUsers.filter(u => String(u.id).trim() !== String(userId).trim());
    localStorage.setItem(USERS_KEY, JSON.stringify(newLocalUsers));

    // Cloud delete
    if (apiUrl) {
        await callApi('DELETE_USER', { id: userId });
        // Fetch fresh list
        return await getUsers();
    }

    return newLocalUsers;
};

// 5. RESET ALL
export const resetAllData = async (): Promise<void> => {
    const apiUrl = getApiUrl();
    
    localStorage.removeItem(USERS_KEY);
    localStorage.removeItem(CURRENT_USER_ID_KEY);

    if (apiUrl) {
        await callApi('RESET_ALL');
    }
};

// 6. IMPORT USERS
export const importUsers = async (usersData: any[]): Promise<void> => {
    const apiUrl = getApiUrl();
    
    const existing = getUsersOffline();
    const newUsers = usersData.map(u => createInitialUser(u.username, u.fullName, UserRole.STUDENT));
    const merged = [...existing];
    newUsers.forEach(nu => {
        if (!merged.find(e => e.id === nu.id)) merged.push(nu);
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(merged));

    if (apiUrl) {
        await callApi('IMPORT_USERS', { users: newUsers });
    }
};


// --- UTILS ---

export const getUsersOffline = (): User[] => {
    try {
        const data = localStorage.getItem(USERS_KEY);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        return [];
    }
};

export const logout = () => {
    localStorage.removeItem(CURRENT_USER_ID_KEY);
};

export const createInitialUser = (username: string, fullName: string, role: UserRole): User => {
    return {
        id: username, 
        username,
        fullName,
        role,
        currentDay: 1,
        totalScore: 0,
        completedDays: [],
        inventory: [],
        history: [] 
    };
};

export const exportUsersToCSV = async () => {
    const users = await getUsers(); 
    const students = users.filter(u => u.role === UserRole.STUDENT);
    
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    csvContent += "Username,Full Name,Total Score,Current Day,Day Completed,Date,Day Score,Reflection,Behaviors\n";

    students.forEach(user => {
        if (user.history && user.history.length > 0) {
            user.history.forEach(h => {
                const behaviorsStr = h.behaviors.join("; ").replace(/,/g, " "); 
                const reflectionStr = h.reflection ? h.reflection.replace(/,/g, " ").replace(/\n/g, " ") : "";
                const row = [
                    user.username,
                    user.fullName,
                    user.totalScore,
                    user.currentDay,
                    h.day,
                    h.date,
                    h.score,
                    `"${reflectionStr}"`,
                    `"${behaviorsStr}"`
                ].join(",");
                csvContent += row + "\r\n";
            });
        } else {
             const row = [
                user.username,
                user.fullName,
                user.totalScore,
                user.currentDay,
                "", "", "", "", ""
             ].join(",");
             csvContent += row + "\r\n";
        }
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `vietinbank_agile_report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const downloadUserImportTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,\uFEFFUsername,FullName\nuser1,Nguyen Van A\nuser2,Tran Thi B";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "template_import_users.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};