import { API_URL } from '../config/api';
import useStore from '../store/useStore';

/**
 * A wrapper around the native fetch API that automatically handles attaching the access token
 * and transparently refreshing it if a 401 Unauthorized error occurs.
 */
export const fetchWithAuth = async (url, options = {}) => {
    let token = localStorage.getItem('token');
    let refreshToken = localStorage.getItem('refreshToken');

    // Configure default headers
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['x-auth-token'] = token;
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers,
    };

    // 1. Initial Request
    let response = await fetch(url, config);

    // 2. If token expired, attempt refresh
    if (response.status === 401) {
        try {
            console.log("Token expired, attempting refresh with refreshToken:", refreshToken ? "Present" : "Missing");
            const refreshRes = await fetch(`${API_URL}/auth/refresh-token`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
                credentials: 'include' 
            });

            console.log("Refresh response status:", refreshRes.status);
            if (refreshRes.ok) {
                const data = await refreshRes.json();
                if (data.token) {
                    // Save new tokens
                    token = data.token;
                    localStorage.setItem('token', token);
                    if (data.refreshToken) {
                        localStorage.setItem('refreshToken', data.refreshToken);
                    }

                    // Re-attach new token
                    config.headers['x-auth-token'] = token;
                    config.headers['Authorization'] = `Bearer ${token}`;

                    // 3. Retry original request
                    response = await fetch(url, config);
                }
                console.error("Refresh token failed or expired.");
                useStore.getState().setUser(null);
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
                
                // We don't force a redirect here to avoid infinite loops during hydration.
                // The components (AdminDashboard/Scanner) will handle the redirect 
                // when they see the user is null.
            }
        } catch (err) {
            console.error('Failed to refresh token during fetchWithAuth:', err);
        }
    }

    return response;
};
