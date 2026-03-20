import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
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
import Scanner from './pages/Scanner';
import About from './pages/About';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import NotFound from './pages/NotFound';
import ConsentBanner from './components/ConsentBanner';
import { API_URL } from './config/api';
import useStore from './store/useStore';

// Protected Route Component for Employees
const EmployeeRoute = ({ children }) => {
    const { user } = useStore();
    const location = useLocation();

    if (user && user.role === 'employee' && location.pathname !== '/scanner') {
        return <Navigate to="/scanner" replace />;
    }
    return children;
};

function App() {
    const { setUser } = useStore();

    useEffect(() => {
        const refreshTokenSession = async () => {
            const refreshToken = localStorage.getItem('refreshToken');
            const token = localStorage.getItem('token');
            
            // If we have a refresh token but no active token, try to get one immediately
            if (refreshToken && !token) {
                try {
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
                    console.error("Session refresh failed", err);
                }
            }
        };

        refreshTokenSession();
    }, []);

    return (
        <HelmetProvider>
            <Router>
                <EmployeeRoute>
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
                            <Route path="/scanner" element={<Scanner />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/privacy" element={<Privacy />} />
                            <Route path="/terms" element={<Terms />} />
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                    </Layout>
                </EmployeeRoute>
                <ConsentBanner />
            </Router>
        </HelmetProvider>
    );
}

export default App;
