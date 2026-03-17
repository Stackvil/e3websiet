import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import { LogOut, ScanLine, XCircle, CheckCircle2 } from 'lucide-react';
import { API_URL } from '../config/api';

const Scanner = () => {
    const { user, setUser } = useStore();
    const navigate = useNavigate();

    const [scanResult, setScanResult] = useState(null);
    const [scanError, setScanError] = useState(null);
    const [isScanning, setIsScanning] = useState(true);
    const [processStatus, setProcessStatus] = useState(null); // 'success', 'error', 'processing', 'verifying'
    const [scannedData, setScannedData] = useState(null);
    const scannerRef = useRef(null);

    // Redirect non-employees back
    useEffect(() => {
        if (!user) {
            // Wait for session restoration if necessary
            const localUser = localStorage.getItem('user');
            if (!localUser) {
                navigate('/login');
            }
        } else if (user.role !== 'employee' && user.role !== 'admin') {
            navigate('/');
        }
    }, [user, navigate]);

    useEffect(() => {
        let html5QrcodeScanner;

        if (isScanning && !scanResult) {
            // Configuration for the scanner
            html5QrcodeScanner = new Html5QrcodeScanner(
                "qr-reader",
                { 
                    fps: 10, 
                    qrbox: { width: 250, height: 250 },
                    supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA]
                },
                /* verbose= */ false
            );

            html5QrcodeScanner.render(onScanSuccess, onScanFailure);
            scannerRef.current = html5QrcodeScanner;
        }

        return () => {
            if (html5QrcodeScanner) {
                html5QrcodeScanner.clear().catch(error => {
                    console.error("Failed to clear html5QrcodeScanner. ", error);
                });
            }
        };
    }, [isScanning, scanResult]);

    const onScanSuccess = async (decodedText, decodedResult) => {
        // Stop scanning after a successful read to prevent multiple API calls
        setIsScanning(false);
        setScanResult(decodedText);
        setProcessStatus('processing');
        
        // Clear scanner UI
        if (scannerRef.current) {
            scannerRef.current.clear();
        }

        // Call the backend to validate/process the ticket
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/tickets/verify`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({ 
                    code: decodedText,
                    location: 'E3'
                })
            });

            const data = await res.json();

            if (res.ok) {
                setScannedData(data.ticket || data.order || data);
                setProcessStatus('verifying');
            } else {
                setProcessStatus('error');
                setScanError(data.message || 'Invalid or already used ticket.');
            }
        } catch (err) {
            console.error('Error processing scan:', err);
            setProcessStatus('error');
            setScanError('Network error while verifying ticket. Please try again.');
        }
    };

    const handleConfirm = () => {
        // Here we could call another API to mark as 'used', 
        // but for now we follow the user requirement of "confirm booking option" after scan details.
        setProcessStatus('success');
        setScanError('Booking confirmed successfully!');
    };

    const onScanFailure = (error) => {
        // handle scan failure, usually better to ignore and keep scanning
        // console.warn(`Code scan error = ${error}`);
    };

    const handleReset = () => {
        setScanResult(null);
        setScanError(null);
        setProcessStatus(null);
        setScannedData(null);
        setIsScanning(true);
    };

    const handleLogout = async () => {
        try {
            await fetch(`${API_URL}/auth/logout`, {
                method: 'POST',
                credentials: 'include'
            });
        } catch (e) {
            console.error("Logout failed", e);
        }
        setUser(null);
        localStorage.removeItem('token');
        navigate('/login');
    };

    if (!user || (user.role !== 'employee' && user.role !== 'admin')) return null;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col pt-20 pb-10 px-4 md:px-0">
            {/* Header Section */}
            <div className="bg-white shadow-sm border-b py-4 px-6 flex justify-between items-center fixed top-0 w-full z-10 h-16">
                <div>
                    <h1 className="text-xl font-heading font-bold text-charcoal-grey flex items-center gap-2">
                        <ScanLine className="text-riverside-teal" />
                        E3 Scanner
                    </h1>
                </div>
                <div className="flex items-center gap-4">
                    <div className="hidden sm:block text-sm text-gray-500 font-bold">
                        {user.name || user.mobile}
                    </div>
                    <button 
                        onClick={handleLogout}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold"
                    >
                        <LogOut size={18} />
                        <span className="hidden sm:inline">Logout</span>
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full mt-8">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl shadow-lg w-full p-6 text-center border overflow-hidden"
                >
                    <h2 className="text-2xl font-bold font-heading mb-6 text-charcoal-grey">Ticket Scanner</h2>

                    {isScanning && !scanResult ? (
                        <div className="mb-6">
                            <div className="border-4 border-dashed border-gray-200 rounded-2xl overflow-hidden p-2 relative bg-black">
                                <div id="qr-reader" className="w-full h-full bg-black mx-auto overflow-hidden"></div>
                                <div className="absolute inset-0 border-2 border-riverside-teal rounded-2xl pointer-events-none opacity-50 m-4 animate-pulse"></div>
                            </div>
                            <p className="text-sm text-gray-500 mt-4 font-bold">Align the QR code within the frame to scan</p>
                        </div>
                    ) : (
                        <div className="py-8 flex flex-col items-center justify-center">
                            {processStatus === 'processing' && (
                                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-riverside-teal mb-4"></div>
                            )}

                            {processStatus === 'verifying' && scannedData && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full text-left">
                                    <div className="bg-riverside-teal/5 border border-riverside-teal/20 rounded-2xl p-5 mb-6">
                                        <h3 className="text-xl font-bold text-riverside-teal mb-4 flex items-center gap-2">
                                            <CheckCircle2 size={24} />
                                            Ticket Scanned
                                        </h3>
                                        
                                        <div className="space-y-4">
                                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                                <span className="text-gray-500 text-sm font-bold uppercase tracking-wider">Order ID</span>
                                                <span className="font-black text-charcoal-grey">#{scannedData.orderId?.slice(-8).toUpperCase() || scannedData._id?.slice(-8).toUpperCase()}</span>
                                            </div>
                                            
                                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                                <span className="text-gray-500 text-sm font-bold uppercase tracking-wider">Customer</span>
                                                <span className="font-bold text-charcoal-grey">{scannedData.customerName || scannedData.userName || 'Guest'}</span>
                                            </div>

                                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                                <span className="text-gray-500 text-sm font-bold uppercase tracking-wider">Mobile</span>
                                                <span className="font-bold text-charcoal-grey">{scannedData.customerMobile || scannedData.userMobile || 'N/A'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mb-6 px-2">
                                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Order Items</h4>
                                        <div className="space-y-3">
                                            {(scannedData.items || []).map((item, idx) => (
                                                <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                                                    <div>
                                                        <p className="font-bold text-charcoal-grey text-sm">{item.name}</p>
                                                        {item.stallName && <p className="text-[10px] text-gray-400 font-bold uppercase">{item.stallName}</p>}
                                                    </div>
                                                    <span className="bg-riverside-teal/10 text-riverside-teal px-3 py-1 rounded-full text-xs font-black">
                                                        x{item.quantity}
                                                    </span>
                                                </div>
                                            ))}
                                            {scannedData.item && (
                                                <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                                                    <div>
                                                        <p className="font-bold text-charcoal-grey text-sm">{scannedData.item.name || scannedData.name}</p>
                                                    </div>
                                                    <span className="bg-riverside-teal/10 text-riverside-teal px-3 py-1 rounded-full text-xs font-black">
                                                        x{scannedData.item.quantity || 1}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleReset}
                                            className="flex-1 border-2 border-gray-100 text-gray-500 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleConfirm}
                                            className="flex-[2] bg-green-500 text-white py-3 rounded-xl font-bold hover:bg-green-600 transition-colors shadow-lg shadow-green-500/20"
                                        >
                                            Confirm Booking
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {processStatus === 'success' && (
                                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center">
                                    <CheckCircle2 size={64} className="text-green-500 mb-4" />
                                    <h3 className="text-3xl font-black text-green-600 mb-2">Success!</h3>
                                    <p className="text-gray-600 font-bold mb-6">{scanError}</p>
                                    
                                    <div className="bg-gray-50 rounded-2xl p-4 w-full border border-dashed border-gray-200">
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Verified Code</p>
                                        <p className="text-xs text-charcoal-grey font-mono break-all">{scanResult}</p>
                                    </div>
                                </motion.div>
                            )}

                            {processStatus === 'error' && (
                                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center">
                                    <XCircle size={64} className="text-red-500 mb-4" />
                                    <h3 className="text-3xl font-black text-red-600 mb-2">Scan Failed</h3>
                                    <p className="text-gray-600 font-bold mb-6">{scanError}</p>
                                    
                                    <div className="bg-red-50 rounded-2xl p-4 w-full border border-red-100">
                                        <p className="text-[10px] text-red-400 font-black uppercase tracking-widest mb-2">Invalid Code</p>
                                        <p className="text-xs text-red-600 font-mono break-all">{scanResult}</p>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    )}

                    {!isScanning && (
                        <button
                            onClick={handleReset}
                            className="w-full bg-riverside-teal text-white py-4 rounded-xl font-bold text-lg hover:bg-teal-700 transition-colors shadow-md mt-6"
                        >
                            Scan Another Ticket
                        </button>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default Scanner;
