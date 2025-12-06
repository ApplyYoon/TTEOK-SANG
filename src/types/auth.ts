export interface User {
    id: string;
    username: string;
    money: number;
    createdAt: string;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
}
