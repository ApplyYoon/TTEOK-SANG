import { User } from '@/types/auth';

const STORAGE_KEY_USER = 'tteok_sang_user';

export const getStoredUser = (): User | null => {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem(STORAGE_KEY_USER);
    return stored ? JSON.parse(stored) : null;
};

export const setStoredUser = (user: User) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
};

export const clearStoredUser = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY_USER);
};

export const login = (username: string): User => {
    // Simulation: Accept any username, create session
    // In a real app, this would verify credentials
    // Check if we have existing data for this user? 
    // For this prototype, we just create/update a session.

    // Try to find if we have saved game state for this user (mocking DB)
    const existingGameData = localStorage.getItem(`tteok_sang_data_${username}`);
    let user: User;

    if (existingGameData) {
        const data = JSON.parse(existingGameData);
        user = data.user;
    } else {
        user = {
            id: Math.random().toString(36).substring(2) + Date.now().toString(36),
            username,
            money: 1000000, // Start with 1 million KRW
            createdAt: new Date().toISOString()
        };
        // Initialize their game data
        localStorage.setItem(`tteok_sang_data_${username}`, JSON.stringify({ user, portfolio: {} }));
    }

    setStoredUser(user);
    return user;
};

export const logout = () => {
    clearStoredUser();
};
