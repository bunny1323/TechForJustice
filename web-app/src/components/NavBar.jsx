import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function NavBar({ currentPage, setCurrentPage, currentResult, scrolled, profile }) {
    const { signOut } = useAuth();
    const isLanding = currentPage === 'landing';
    const isTransparent = isLanding && !scrolled;

    const navClasses = isTransparent
        ? "bg-transparent absolute w-full top-0 z-50 transition-colors duration-300 border-b border-transparent"
        : "bg-[#0B1F3A] border-b border-[rgba(255,255,255,0.08)] sticky w-full top-0 z-50 transition-colors duration-300";

    const logoColor = "#FFFFFF";
    const subColor = "text-[#C9A66B]";

    return (
        <nav className={navClasses}>
            <div className="flex justify-between items-center px-4 md:px-6 max-w-[1200px] mx-auto w-full h-16">
                {/* Left — Logo */}
                <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <span style={{
                                fontFamily: "'Instrument Sans', sans-serif",
                                fontWeight: 400,
                                fontSize: "15px",
                                color: logoColor,
                                letterSpacing: "0.01em",
                                transition: "color 0.3s"
                            }}>
                                TechFor
                            </span>
                            <span style={{
                                fontFamily: "'Fraunces', serif",
                                fontStyle: "italic",
                                fontWeight: 500,
                                fontSize: "15px",
                                color: logoColor,
                                letterSpacing: "0.01em",
                                transition: "color 0.3s"
                            }}>
                                Justice
                            </span>
                        </div>
                        <span className={`font-label text-[10px] uppercase tracking-wider transition-colors duration-300 ${subColor}`}>
                            National Litigation Review System
                        </span>
                    </div>
                </div>

                {/* Centre — Nav tabs */}
                {!isLanding && (
                    <div className="hidden md:flex space-x-6 h-full items-end">
                        <button
                            className={`font-label text-[11px] uppercase tracking-widest font-semibold pb-1 transition-colors duration-200 ${currentPage === 'newcase' ? 'text-[#FFFFFF] border-b-2 border-[#C9A66B]' : 'text-[rgba(255,255,255,0.6)] hover:text-[#FFFFFF]'}`}
                            onClick={() => setCurrentPage('newcase')}
                        >
                            New Case
                        </button>
                        <button
                            className={`font-label text-[11px] uppercase tracking-widest font-semibold pb-1 transition-colors duration-200 ${currentPage === 'decision' ? 'text-[#FFFFFF] border-b-2 border-[#C9A66B]' : 'text-[rgba(255,255,255,0.6)] hover:text-[#FFFFFF]'}`}
                            onClick={() => { if (currentResult != null) setCurrentPage('decision'); }}
                            style={currentResult == null ? { color: 'rgba(255,255,255,0.3)', cursor: 'not-allowed', pointerEvents: 'none' } : {}}
                        >
                            Decision
                        </button>
                        <button
                            className={`font-label text-[11px] uppercase tracking-widest font-semibold pb-1 transition-colors duration-200 ${currentPage === 'caselog' ? 'text-[#FFFFFF] border-b-2 border-[#C9A66B]' : 'text-[rgba(255,255,255,0.6)] hover:text-[#FFFFFF]'}`}
                            onClick={() => setCurrentPage('caselog')}
                        >
                            Case Log
                        </button>
                    </div>
                )}

                {/* Right — Officer info + Sign out */}
                <div className="flex items-center gap-4">
                    {profile && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            {/* Officer info */}
                            <div style={{ textAlign: 'right' }}>
                                <div style={{
                                    fontFamily: "'Instrument Sans', sans-serif",
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: '#FFFFFF'
                                }}>
                                    {profile.full_name}
                                </div>
                                <div style={{
                                    fontFamily: "'Instrument Sans', sans-serif",
                                    fontSize: '11px',
                                    color: 'rgba(255,255,255,0.6)'
                                }}>
                                    {profile.designation}{profile.designation && profile.department ? ' · ' : ''}{profile.department}
                                </div>
                            </div>

                            {/* Sign out button */}
                            <button
                                id="navbar-signout"
                                onClick={signOut}
                                style={{
                                    border: '1px solid rgba(255,255,255,0.15)',
                                    background: 'transparent',
                                    color: 'rgba(255,255,255,0.6)',
                                    fontFamily: "'Instrument Sans', sans-serif",
                                    fontSize: '12px',
                                    borderRadius: '6px',
                                    padding: '7px 14px',
                                    cursor: 'pointer',
                                    transition: 'border-color 0.2s, color 0.2s'
                                }}
                                onMouseEnter={e => { e.target.style.borderColor = 'rgba(255,255,255,0.35)'; e.target.style.color = '#FFFFFF'; }}
                                onMouseLeave={e => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.color = 'rgba(255,255,255,0.6)'; }}
                            >
                                Sign out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
