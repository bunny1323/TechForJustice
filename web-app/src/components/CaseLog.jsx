import React, { useEffect, useState } from 'react';
import { supabase } from '../db/supabaseclient';
import { useAuth } from '../context/AuthContext';

export default function CaseLog({ sessionCases, setCurrentPage }) {
    const { user } = useAuth();
    const [dbCases, setDbCases] = useState([]);

    useEffect(() => {
        if (!user) return;

        fetchMyCases();

        // Real-time subscription for escalation status updates
        const subscription = supabase
            .channel('cases-updates')
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'cases',
                filter: `submitted_by=eq.${user.id}`
            }, (payload) => {
                setDbCases(prev => prev.map(c =>
                    c.id === payload.new.id ? payload.new : c
                ));
            })
            .subscribe();

        return () => subscription.unsubscribe();
    }, [user]);

    async function fetchMyCases() {
        const { data } = await supabase
            .from('cases')
            .select('*')
            .eq('submitted_by', user.id)
            .order('created_at', { ascending: false });
        setDbCases(data || []);
    }

    // Use dbCases from Supabase, fallback to sessionCases if DB is empty
    const cases = dbCases.length > 0 ? dbCases : sessionCases;

    const total = cases.length;
    const rejected = cases.filter(c => (c.verdict || c.verdict) === 'DO_NOT_APPEAL').length;
    const adr = cases.filter(c => c.verdict === 'REFER_ADR').length;
    const escalated = cases.filter(c => c.verdict === 'ESCALATE').length;

    const adrRate = total > 0 ? Math.round((adr / total) * 100) : 0;
    const avgClaim = total > 0
        ? (cases.reduce((acc, c) => acc + (parseFloat(c.claim_amount || c.claimAmount) || 0), 0) / total).toFixed(1)
        : '0.0';
    const successRate = total > 0
        ? Math.round((cases.filter(c => c.verdict === 'PROCEED_TO_APPEAL').length / total) * 100)
        : 0;

    function getEscalationBadge(c) {
        if (c.verdict !== 'ESCALATE' && c.verdict !== 'ESCALATE') return null;
        if (!c.escalation_status) return null;

        const statusMap = {
            pending: { bg: '#FEF3C7', text: '#92500B', label: 'PENDING REVIEW' },
            approved: { bg: '#EAF3DE', text: '#3B7A16', label: 'APPROVED' },
            rejected: { bg: '#FEE2E2', text: '#991B1B', label: 'REJECTED' }
        };
        const s = statusMap[c.escalation_status];
        if (!s) return null;

        return (
            <div>
                <span style={{
                    display: 'inline-block',
                    background: s.bg,
                    color: s.text,
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                    padding: '3px 8px',
                    borderRadius: '4px'
                }}>
                    {s.label}
                </span>
                {c.review_reason && (
                    <div style={{
                        fontSize: '12px',
                        color: '#4B5563',
                        marginTop: '4px',
                        fontFamily: "'Instrument Sans', sans-serif"
                    }}>
                        {c.review_reason}
                    </div>
                )}
            </div>
        );
    }

    return (
        <main className="flex-grow flex flex-col w-full bg-[#FFFFFF]">
            {/* Dark Emerald Hero Strip */}
            <div className="w-full bg-[#0B1F3A] py-[48px]">
                <div className="max-w-[1200px] mx-auto px-[32px]">
                    <div className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#C9A66B] mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px]">history</span>
                        SESSION REGISTER · CASE HISTORY
                    </div>
                    <h1 className="text-[40px] font-semibold text-white tracking-tight leading-tight">
                        Case Log
                    </h1>
                    <div className="text-[14px] text-[#C9A66B] mt-3">
                        All cases evaluated during the current review session.
                    </div>
                </div>
            </div>

            <div className="flex-grow w-full pt-[40px] px-[20px] md:px-[32px] pb-[80px]">
                <div className="max-w-[1200px] mx-auto flex flex-col gap-10">

                    {/* Analytics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 shadow-sm hover:shadow-md transition-shadow group">
                            <h3 className="text-[13px] font-medium text-[#6B7280] uppercase tracking-wider mb-2">Total Cases</h3>
                            <div className="flex items-end justify-between">
                                <div className="text-[40px] font-semibold text-[#111827] leading-none">{total}</div>
                                <div className="flex items-center text-[#C9A66B] text-[13px] font-medium mb-1">
                                    <span className="material-symbols-outlined text-[16px] mr-0.5">trending_up</span>
                                    12%
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 shadow-sm hover:shadow-md transition-shadow group">
                            <h3 className="text-[13px] font-medium text-[#6B7280] uppercase tracking-wider mb-2">Rejected</h3>
                            <div className="flex items-end justify-between">
                                <div className="text-[40px] font-semibold text-[#111827] leading-none">{rejected}</div>
                                <div className="flex items-center text-[#B45309] text-[13px] font-medium mb-1">
                                    <span className="material-symbols-outlined text-[16px] mr-0.5">trending_up</span>
                                    4%
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 shadow-sm hover:shadow-md transition-shadow group">
                            <h3 className="text-[13px] font-medium text-[#6B7280] uppercase tracking-wider mb-2">ADR Recommended</h3>
                            <div className="flex items-end justify-between">
                                <div className="text-[40px] font-semibold text-[#111827] leading-none">{adr}</div>
                                <div className="flex items-center text-[#C9A66B] text-[13px] font-medium mb-1">
                                    <span className="material-symbols-outlined text-[16px] mr-0.5">trending_up</span>
                                    18%
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 shadow-sm hover:shadow-md transition-shadow group">
                            <h3 className="text-[13px] font-medium text-[#6B7280] uppercase tracking-wider mb-2">Escalated</h3>
                            <div className="flex items-end justify-between">
                                <div className="text-[40px] font-semibold text-[#111827] leading-none">{escalated}</div>
                                <div className="flex items-center text-[#6B7280] text-[13px] font-medium mb-1">
                                    <span className="material-symbols-outlined text-[16px] mr-0.5">trending_flat</span>
                                    0%
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Insights Section */}
                    <div>
                        <h2 className="text-[20px] font-semibold text-[#111827] mb-6">Session Insights</h2>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

                            <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 shadow-sm">
                                <h3 className="text-[14px] font-medium text-[#6B7280] mb-6">Cases by Category</h3>
                                <div className="flex items-center justify-center relative w-full h-[120px]">
                                    <div className="w-[100px] h-[100px] rounded-full" style={{ background: 'conic-gradient(#1E3A5F 0% 45%, #C9A66B 45% 75%, #E5E7EB 75% 100%)' }}></div>
                                    <div className="absolute w-[70px] h-[70px] bg-white rounded-full flex items-center justify-center">
                                        <span className="material-symbols-outlined text-[#6B7280]">pie_chart</span>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2 mt-4 text-[12px] font-medium text-[#6B7280]">
                                    <div className="flex items-center justify-between"><span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#1E3A5F]"></div>Tax</span>45%</div>
                                    <div className="flex items-center justify-between"><span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#C9A66B]"></div>Service</span>30%</div>
                                    <div className="flex items-center justify-between"><span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#E5E7EB]"></div>Other</span>25%</div>
                                </div>
                            </div>

                            <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 shadow-sm flex flex-col justify-between">
                                <h3 className="text-[14px] font-medium text-[#6B7280]">ADR Recommendation Rate</h3>
                                <div className="flex flex-col mt-4">
                                    <div className="text-[36px] font-semibold text-[#1E3A5F]">{adrRate}%</div>
                                    <p className="text-[13px] text-[#6B7280] mt-2 leading-relaxed">
                                        Strong alignment with National Litigation Policy goals for alternative dispute resolution.
                                    </p>
                                </div>
                            </div>

                            <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 shadow-sm flex flex-col justify-between">
                                <h3 className="text-[14px] font-medium text-[#6B7280]">Average Claim Amount</h3>
                                <div className="flex flex-col mt-4">
                                    <div className="text-[36px] font-semibold text-[#111827]">₹{avgClaim}L</div>
                                    <p className="text-[13px] text-[#6B7280] mt-2 leading-relaxed">
                                        Below the ₹20 Lakh threshold for mandatory department-level review.
                                    </p>
                                </div>
                            </div>

                            <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 shadow-sm flex flex-col justify-between">
                                <h3 className="text-[14px] font-medium text-[#6B7280]">Appellate Success Rate</h3>
                                <div className="flex flex-col mt-4">
                                    <div className="text-[36px] font-semibold text-[#C9A66B]">{successRate}%</div>
                                    <p className="text-[13px] text-[#6B7280] mt-2 leading-relaxed">
                                        Projected success probability for cases marked "Proceed to Appeal".
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Cases Table */}
                    <div>
                        <div className="flex items-center justify-between mb-6 border-b border-[#E5E7EB] pb-4">
                            <h2 className="text-[20px] font-semibold text-[#111827]">Recent Session Cases</h2>
                            <div className="text-[13px] text-[#6B7280] font-medium bg-white border border-[#E5E7EB] px-3 py-1.5 rounded-lg cursor-pointer hover:bg-[#F9FAFB]">
                                Filter by Verdict
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            {cases.length === 0 ? (
                                <div className="bg-white border border-[#E5E7EB] rounded-[16px] p-12 text-center text-[#6B7280]">
                                    <span className="material-symbols-outlined text-[48px] text-[#D1D5DB] mb-4">inbox</span>
                                    <p className="text-[15px]">No cases logged in this session yet.</p>
                                </div>
                            ) : (
                                <table style={{ width: '100%', borderCollapse: 'collapse', background: '#FFFFFF', borderRadius: '12px', overflow: 'hidden', border: '1px solid #E5E7EB' }}>
                                    <thead>
                                        <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                                            {['CASE REF', 'CATEGORY', 'AMOUNT', 'DISPOSITION', 'ESCALATION STATUS', 'SUBMITTED'].map(col => (
                                                <th key={col} style={{
                                                    padding: '12px 16px',
                                                    textAlign: 'left',
                                                    fontSize: '11px',
                                                    fontWeight: 600,
                                                    letterSpacing: '0.08em',
                                                    color: '#6B7280',
                                                    fontFamily: "'Instrument Sans', sans-serif",
                                                    textTransform: 'uppercase'
                                                }}>
                                                    {col}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cases.map((c, i) => {
                                            const verdict = c.verdict;
                                            const caseRef = c.case_ref || c.caseRef;
                                            const category = c.category;
                                            const amount = c.claim_amount || c.claimAmount;
                                            const createdAt = c.created_at
                                                ? new Date(c.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                                                : '—';

                                            const verdictColour = c.verdict_colour || c.verdictColour;
                                            const verdictStyles = {
                                                DO_NOT_APPEAL: { bg: '#FEF2F2', text: '#991B1B', border: '#FCA5A5' },
                                                PROCEED_TO_APPEAL: { bg: '#F0FDF4', text: '#166534', border: '#86EFAC' },
                                                REFER_ADR: { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
                                                ESCALATE: { bg: '#EFF6FF', text: '#1E40AF', border: '#93C5FD' }
                                            };
                                            const vs = verdictStyles[verdict] || { bg: '#FAF8F3', text: '#374151', border: '#D1D5DB' };

                                            return (
                                                <tr key={i} style={{ borderBottom: i < cases.length - 1 ? '1px solid #FAF8F3' : 'none' }}>
                                                    <td style={{ padding: '14px 16px', fontFamily: "'Instrument Sans', sans-serif", fontSize: '14px', fontWeight: 600, color: '#111827' }}>
                                                        {caseRef}
                                                    </td>
                                                    <td style={{ padding: '14px 16px', fontFamily: "'Instrument Sans', sans-serif", fontSize: '13px', color: '#6B7280' }}>
                                                        {category}
                                                    </td>
                                                    <td style={{ padding: '14px 16px', fontFamily: "'Instrument Sans', sans-serif", fontSize: '13px', color: '#111827', fontWeight: 500 }}>
                                                        ₹{amount} L
                                                    </td>
                                                    <td style={{ padding: '14px 16px' }}>
                                                        <span style={{
                                                            background: vs.bg,
                                                            color: vs.text,
                                                            border: `1px solid ${vs.border}`,
                                                            borderRadius: '6px',
                                                            padding: '3px 10px',
                                                            fontSize: '11px',
                                                            fontWeight: 700,
                                                            letterSpacing: '0.05em',
                                                            fontFamily: "'Instrument Sans', sans-serif"
                                                        }}>
                                                            {verdict?.replace(/_/g, ' ')}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '14px 16px' }}>
                                                        {verdict === 'ESCALATE' ? getEscalationBadge(c) : (
                                                            <span style={{ fontSize: '12px', color: '#D1D5DB', fontFamily: "'Instrument Sans', sans-serif" }}>—</span>
                                                        )}
                                                    </td>
                                                    <td style={{ padding: '14px 16px', fontFamily: "'Instrument Sans', sans-serif", fontSize: '12px', color: '#9CA3AF' }}>
                                                        {createdAt}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </main>
    );
}
