import React, { useState, useEffect } from 'react';
import { axiosInstance, axiosPrivate } from '../api/axios';
import { AuthContext } from './auth-context';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initial check to see if we can get a new access token via refresh cookie
    useEffect(() => {
        const verifyAuth = async () => {
            try {
                // If this succeeds, it means our HttpOnly cookie is valid!
                const response = await axiosInstance.post('/auth/refresh');
                setAccessToken(response.data.data.accessToken);
                // In a full implementation, you'd also fetch the user profile here using the new token
            } catch (error) {
                console.error('No valid session found', error);
            } finally {
                setLoading(false);
            }
        };

        verifyAuth();
    }, []);

    // Update Axios Interceptors whenever accessToken changes
    useEffect(() => {
        const requestIntercept = axiosPrivate.interceptors.request.use(
            config => {
                if (!config.headers['Authorization'] && accessToken) {
                    config.headers['Authorization'] = `Bearer ${accessToken}`;
                }
                return config;
            },
            error => Promise.reject(error)
        );

        return () => {
            axiosPrivate.interceptors.request.eject(requestIntercept);
        };
    }, [accessToken]);

    const login = (userData, token) => {
        setUser(userData);
        setAccessToken(token);
    };

    const logout = async () => {
        try {
            await axiosInstance.post('/auth/logout');
        } catch (err) {
            console.error('Logout error', err);
        } finally {
            setUser(null);
            setAccessToken(null);
        }
    };

    const value = {
        user,
        accessToken,
        login,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
