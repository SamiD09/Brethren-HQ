import { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        const checkAuth = async () => {
            try {
                const token = localStorage.getItem('access_token');
                if (!token) {
                    if (!cancelled) setLoading(false);
                    return;
                }

                const res = await api.get('/auth/user/');
                if (cancelled) return;
                setUser(res.data);
                
                try {
                    const profileRes = await api.get('/profiles/me/');
                    if (!cancelled) setProfile(profileRes.data);
                } catch (err) {
                    console.error('Failed to fetch profile:', err);
                    if (!cancelled) setProfile(null);
                }
            } catch (error) {
                console.error('Auth check failed:', error);
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                if (!cancelled) {
                    setUser(null);
                    setProfile(null);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        checkAuth();
        return () => { cancelled = true; };
    }, []);

    const login = async (username, password) => {
        try {
            // Send login credentials
            const res = await api.post('/auth/login/', { username, password });
            
            // Store tokens from response
            if (res.data.access) {
                localStorage.setItem('access_token', res.data.access);
            }
            if (res.data.refresh) {
                localStorage.setItem('refresh_token', res.data.refresh);
            }

            // Update Authorization header
            if (res.data.access) {
                api.defaults.headers['Authorization'] = `Bearer ${res.data.access}`;
            }

            // Fetch current user data
            const userRes = await api.get('/auth/user/');
            setUser(userRes.data);
            
            // Try to fetch profile
            try {
                const profileRes = await api.get('/profiles/me/');
                setProfile(profileRes.data);
            } catch (err) {
                console.warn('Profile fetch failed (may not exist yet):', err);
                setProfile(null);
            }
            
            return res.data;
        } catch (error) {
            // Clear tokens on login failure
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            setUser(null);
            setProfile(null);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout/');
        } catch (err) {
            console.error('Logout request failed:', err);
        } finally {
            // Always clear local state and tokens
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            delete api.defaults.headers['Authorization'];
            setUser(null);
            setProfile(null);
        }
    };

    const updateProfile = async (profileData) => {
        if (!profile) throw new Error('Profile not loaded yet');
        const res = await api.put(`/profiles/${profile.slug}/`, profileData);
        setProfile(res.data);
        return res.data;
    };

    const handleOAuthCallback = async () => {
        try {
            const res = await api.get('/auth/user/');
            setUser(res.data);

            try {
                const profileRes = await api.get('/profiles/me/');
                setProfile(profileRes.data);
            } catch {
                setProfile(null);
            }

            return res.data;
        } catch (error) {
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, profile, login, logout, updateProfile, handleOAuthCallback, loading }}>
            {children}
        </AuthContext.Provider>
    );
};