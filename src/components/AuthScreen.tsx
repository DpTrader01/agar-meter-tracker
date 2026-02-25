import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthScreen: React.FC<any> = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const navigate = useNavigate();

    const handleAuth = (e: React.FormEvent) => {
        e.preventDefault();
        const displayName = isLogin ? "Operator 01" : `${firstName} ${lastName}`;
        onLogin({ name: displayName });
        navigate('/dashboard');
    };

    return (
        <div className="stitch-page" style={{ justifyContent: 'center', alignItems: 'center', background: 'var(--bg-gradient)' }}>
            <div className="stitch-card" style={{ width: '420px', padding: '3rem', textAlign: 'center' }}>
                <div style={{ width: '64px', height: '64px', background: 'var(--accent-blue)', borderRadius: '12px', margin: '0 auto 1.5rem auto', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '1.5rem', boxShadow: 'var(--shadow-glow)' }}>A</div>
                <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '1.75rem', letterSpacing: '0.5px' }}>Agar Meter Tracker</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2.5rem' }}>Precision Measurement & Industrial Tracking</p>

                <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', padding: '0.3rem', borderRadius: '10px', marginBottom: '2.5rem' }}>
                    <button
                        type="button"
                        className="stitch-btn-primary"
                        style={{ flex: 1, background: isLogin ? 'var(--accent-blue)' : 'transparent', boxShadow: isLogin ? 'none' : 'none' }}
                        onClick={() => setIsLogin(true)}
                    >
                        LOGIN
                    </button>
                    <button
                        type="button"
                        className="stitch-btn-primary"
                        style={{ flex: 1, background: !isLogin ? 'var(--accent-blue)' : 'transparent', boxShadow: !isLogin ? 'none' : 'none' }}
                        onClick={() => setIsLogin(false)}
                    >
                        SIGN UP
                    </button>
                </div>

                {isLogin ? (
                    <form onSubmit={handleAuth} style={{ textAlign: 'left' }}>
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>Email Address</label>
                            <input type="email" className="stitch-input" style={{ width: '100%' }} placeholder="operator@agar.com" required />
                        </div>
                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>Password</label>
                            <input type="password" className="stitch-input" style={{ width: '100%' }} placeholder="••••••••" required />
                        </div>
                        <button type="submit" className="stitch-btn-primary" style={{ width: '100%', padding: '1rem' }}>ACCESS DASHBOARD</button>
                    </form>
                ) : (
                    <form onSubmit={handleAuth} style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>First Name</label>
                                <input
                                    type="text"
                                    className="stitch-input"
                                    style={{ width: '100%' }}
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    placeholder="John"
                                    required
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>Last Name</label>
                                <input
                                    type="text"
                                    className="stitch-input"
                                    style={{ width: '100%' }}
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="Doe"
                                    required
                                />
                            </div>
                        </div>
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>Email Address</label>
                            <input type="email" className="stitch-input" style={{ width: '100%' }} placeholder="operator@agar.com" required />
                        </div>
                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>Password</label>
                            <input type="password" className="stitch-input" style={{ width: '100%' }} placeholder="••••••••" required />
                        </div>
                        <button type="submit" className="stitch-btn-primary" style={{ width: '100%', padding: '1rem' }}>CREATE ACCOUNT</button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AuthScreen;
