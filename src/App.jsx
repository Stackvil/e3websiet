import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Dine from './pages/Dine';
import Play from './pages/Play';
import Events from './pages/Events';
import DomeBooking from './pages/DomeBooking';
import Contact from './pages/Contact';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import YourTickets from './pages/YourTickets';
import Success from './pages/Success';
import Failed from './pages/Failed';
import Profile from './pages/Profile';
import ConsentBanner from './components/ConsentBanner';
import { API_URL } from './config/api';
import useStore from './store/useStore';

function App() {
    const { setUser } = useStore();

    useEffect(() => {
        const restoreSession = async () => {
            const localUser = localStorage.getItem('user');
            if (localUser) {
                try {
                    setUser(JSON.parse(localUser));
                } catch (e) {
                    console.error("Error parsing user data", e);
                    localStorage.removeItem('user');
                }
            }

            try {
                // Attempt to refresh token using refreshToken from localStorage
                const refreshToken = localStorage.getItem('refreshToken');
                if (!refreshToken) return; // Guard against null refresh token

                const res = await fetch(`${API_URL}/auth/refresh-token`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken }),
                    credentials: 'include'
                });

                if (res.ok) {
                    const data = await res.json();
                    if (data.token) {
                        localStorage.setItem('token', data.token);
                        if (data.refreshToken) {
                            localStorage.setItem('refreshToken', data.refreshToken);
                        }
                    }
                }
            } catch (err) {
                // Silent fail for session restore
            }
        };

        restoreSession();
    }, [setUser]);

    return (
        <Router>
            <Layout>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/dine" element={<Dine />} />
                    <Route path="/play" element={<Play />} />
                    <Route path="/events" element={<Events />} />
                    <Route path="/dome-booking" element={<DomeBooking />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/tickets" element={<YourTickets />} />
                    <Route path="/success" element={<Success />} />
                    <Route path="/failed" element={<Failed />} />
                    <Route path="/profile" element={<Profile />} />
                </Routes>
            </Layout>
            <ConsentBanner />
        </Router>
    );
}

export default App;
