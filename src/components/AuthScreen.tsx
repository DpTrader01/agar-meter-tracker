import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthScreen: React.FC<any> = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const REQUIRED_PASSWORD = 'factoryonly';

    const handleAuth = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (isLogin) {
            if (password === REQUIRED_PASSWORD) {
                onLogin({ name: "Authorized Operator" });
                navigate('/dashboard');
            } else {
                setError('INVALID ACCESS CODE. PLEASE CONTACT SYSTEM ADMINISTRATOR.');
            }
        } else {
            // Sign up is just a demo for the boss
            onLogin({ name: `${firstName} ${lastName}` });
            navigate('/dashboard');
        }
    };

    return (
        <div className="stitch-page" style={{
            justifyContent: 'center',
            alignItems: 'center',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Decorative Elements */}
            <div style={{ position: 'absolute', width: '500px', height: '500px', background: 'var(--accent-blue)', opacity: 0.1, filter: 'blur(100px)', top: '-10%', right: '-10%' }}></div>
            <div style={{ position: 'absolute', width: '400px', height: '400px', background: '#3b82f6', opacity: 0.05, filter: 'blur(120px)', bottom: '-10%', left: '-10%' }}></div>

            <div className="stitch-card" style={{
                width: '420px',
                padding: '3rem',
                textAlign: 'center',
                background: 'rgba(30, 41, 59, 0.7)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                zIndex: 10
            }}>
                <div style={{
                    width: '64px',
                    height: '64px',
                    background: 'linear-gradient(135deg, var(--accent-blue) 0%, #1d4ed8 100%)',
                    borderRadius: '16px',
                    margin: '0 auto 1.5rem auto',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontWeight: 'bold',
                    fontSize: '1.5rem',
                    color: 'white',
                    boxShadow: '0 0 20px rgba(37, 99, 235, 0.4)'
                }}>A</div>

                <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '1.75rem', letterSpacing: '1px', fontWeight: 800 }}>AGAR CORP</h1>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', marginBottom: '2.5rem', textTransform: 'uppercase', letterSpacing: '2px' }}>Operational Tracking System</p>

                <div style={{ display: 'flex', background: 'rgba(0,0,0,0.3)', padding: '4px', borderRadius: '12px', marginBottom: '2rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <button
                        type="button"
                        style={{
                            flex: 1,
                            padding: '10px',
                            borderRadius: '8px',
                            border: 'none',
                            color: isLogin ? 'white' : 'rgba(255,255,255,0.4)',
                            background: isLogin ? 'rgba(255,255,255,0.1)' : 'transparent',
                            fontWeight: '600',
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onClick={() => { setIsLogin(true); setError(''); }}
                    >
                        LOGIN
                    </button>
                    <button
                        type="button"
                        style={{
                            flex: 1,
                            padding: '10px',
                            borderRadius: '8px',
                            border: 'none',
                            color: !isLogin ? 'white' : 'rgba(255,255,255,0.4)',
                            background: !isLogin ? 'rgba(255,255,255,0.1)' : 'transparent',
                            fontWeight: '600',
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onClick={() => { setIsLogin(false); setError(''); }}
                    >
                        SIGN UP
                    </button>
                </div>

                {error && (
                    <div style={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        color: '#fca5a5',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        fontSize: '0.7rem',
                        marginBottom: '1.5rem',
                        fontWeight: '600'
                    }}>
                        ⚠️ {error}
                    </div>
                )}

                {isLogin ? (
                    <form onSubmit={handleAuth} style={{ textAlign: 'left' }}>
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: '700', marginBottom: '0.5rem', display: 'block' }}>Email Address</label>
                            <input
                                type="email"
                                className="stitch-input"
                                style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}
                                placeholder="name@agarcorp.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: '700', marginBottom: '0.5rem', display: 'block' }}>Security Password</label>
                            <input
                                type="password"
                                className="stitch-input"
                                style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="stitch-btn-primary" style={{ width: '100%', padding: '1rem', fontWeight: 'bold' }}>ACCESS SECURE PORTAL</button>
                    </form>
                ) : (
                    <form onSubmit={handleAuth} style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: '700', marginBottom: '0.5rem', display: 'block' }}>First Name</label>
                                <input
                                    type="text"
                                    className="stitch-input"
                                    style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    placeholder="Engineer"
                                    required
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: '700', marginBottom: '0.5rem', display: 'block' }}>Last Name</label>
                                <input
                                    type="text"
                                    className="stitch-input"
                                    style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="Name"
                                    required
                                />
                            </div>
                        </div>
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: '700', marginBottom: '0.5rem', display: 'block' }}>Email Address</label>
                            <input
                                type="email"
                                className="stitch-input"
                                style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}
                                placeholder="name@agarcorp.com"
                                required
                            />
                        </div>
                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', fontWeight: '700', marginBottom: '0.5rem', display: 'block' }}>Industrial PIN</label>
                            <input type="password" className="stitch-input" style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }} placeholder="••••••••" required />
                        </div>
                        <button type="submit" className="stitch-btn-primary" style={{ width: '100%', padding: '1rem', fontWeight: 'bold' }}>CREATE AUTHORIZED PROFILE</button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AuthScreen;
