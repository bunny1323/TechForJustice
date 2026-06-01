import React, { useEffect, useState } from 'react';
import { supabase } from '../db/supabaseclient';
import { useAuth } from '../context/AuthContext';

export default function SeniorDashboard() {
    const { user, profile, signOut } = useAuth();
    const [cases, setCases] = useState([]);
    const [selectedCase, setSelectedCase] = useState(null);
    const [decision, setDecision] = useState(null); // 'approved' | 'rejected'
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [judgmentURL, setJudgmentURL] = useState(null);

    useEffect(() => {
        fetchEscalatedCases();
    }, []);

    async function fetchEscalatedCases() {
        const { data } = await supabase
            .from('cases')
            .select(`
                *,
                profiles!submitted_by (
                    full_name,
                    designation,
                    department
                )
            `)
            .not('escalation_status', 'is', null)
            .order('created_at', { ascending: false });

        setCases(data || []);
    }

    async function submitReview(caseId, dec, reas) {
        setSubmitting(true);
        const { data: seniorProfile } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', user.id)
            .single();

        await supabase
            .from('cases')
            .update({
                escalation_status: dec,
                reviewed_by: seniorProfile.id,
                review_reason: reas,
                reviewed_at: new Date().toISOString()
            })
            .eq('id', caseId);

        setSubmitting(false);
        fetchEscalatedCases();
        setSelectedCase(null);
        setDecision(null);
        setReason('');
    }

    const pending = cases.filter(c => c.escalation_status === 'pending');
    const approved = cases.filter(c => c.escalation_status === 'approved');
    const rejected = cases.filter(c => c.escalation_status === 'rejected');

    async function openReview(caseItem) {
        setSelectedCase(caseItem);
        setDecision(null);
        setReason('');
        setJudgmentURL(null);

        if (caseItem.judgment_file_path) {
            const { data } = await supabase
                .storage
                .from('judgment-documents')
                .createSignedUrl(
                    caseItem.judgment_file_path, 
                    3600
                );
            if (data?.signedUrl) {
                setJudgmentURL(data.signedUrl);
            }
        } else {
            setJudgmentURL(null);
        }
    }

    function closeModal() {
        setSelectedCase(null);
        setDecision(null);
        setReason('');
    }

    const statusBadge = (status) => {
        const styles = {
            pending: { bg: '#FEF3C7', text: '#92500B', label: 'PENDING' },
            approved: { bg: '#EAF3DE', text: '#3B7A16', label: 'APPROVED' },
            rejected: { bg: '#FEE2E2', text: '#991B1B', label: 'REJECTED' }
        };
        const s = styles[status] || styles.pending;
        return (
            <span style={{
                background: s.bg,
                color: s.text,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                padding: '3px 10px',
                borderRadius: '4px',
                fontFamily: "'Instrument Sans', sans-serif"
            }}>
                {s.label}
            </span>
        );
    };

    return (
        <div style={{ minHeight: '100vh', background: '#FAF8F3', fontFamily: "'Instrument Sans', sans-serif" }}>

            {/* Navbar */}
            <nav style={{
                background: '#0B1F3A',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                position: 'sticky',
                top: 0,
                zIndex: 50
            }}>
                <div style={{
                    maxWidth: '1100px',
                    margin: '0 auto',
                    padding: '0 32px',
                    height: '64px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    {/* Logo */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <span style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '15px', fontWeight: 400, color: '#FAF8F3' }}>TechFor</span>
                            <span style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontSize: '15px', fontWeight: 500, color: '#FAF8F3' }}>Justice</span>
                        </div>
                        <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#C9A66B' }}>National Litigation Review System</span>
                    </div>

                    {/* Centre label */}
                    <div style={{ fontSize: '13px', color: '#C9A66B', fontFamily: "'Instrument Sans', sans-serif" }}>
                        Senior Officer Review Portal
                    </div>

                    {/* Right — officer info + sign out */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        {profile && (
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '13px', fontWeight: 500, color: '#FAF8F3' }}>{profile.full_name}</div>
                                <div style={{ fontSize: '11px', color: '#C9A66B' }}>
                                    {profile.designation}{profile.designation && profile.department ? ' · ' : ''}{profile.department}
                                </div>
                            </div>
                        )}
                        <button
                            id="senior-signout"
                            onClick={signOut}
                            style={{
                                border: '1px solid rgba(255,255,255,0.15)',
                                background: 'transparent',
                                color: '#C9A66B',
                                fontSize: '12px',
                                borderRadius: '6px',
                                padding: '7px 14px',
                                cursor: 'pointer'
                            }}
                        >
                            Sign out
                        </button>
                    </div>
                </div>
            </nav>

            {/* Page header band */}
            <div style={{ background: '#0B1F3A', padding: '48px 0' }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 32px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#C9A66B', marginBottom: '12px' }}>
                        SENIOR OFFICER · REVIEW PORTAL
                    </div>
                    <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: '36px', fontWeight: 500, color: '#FFFFFF', margin: 0 }}>
                        Escalation Review
                    </h1>
                    <p style={{ fontSize: '14px', color: '#C9A66B', marginTop: '12px' }}>
                        Cases requiring senior officer disposition approval
                    </p>
                </div>
            </div>

            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 32px 80px' }}>

                {/* Stat cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' }}>
                    {[
                        { label: 'PENDING REVIEW', count: pending.length, color: '#C9A66B', desc: 'Awaiting your decision' },
                        { label: 'APPROVED', count: approved.length, color: '#3B7A16', desc: 'Cleared for appeal' },
                        { label: 'REJECTED', count: rejected.length, color: '#991B1B', desc: 'Appeal not recommended' }
                    ].map(stat => (
                        <div key={stat.label} style={{
                            background: '#FFFFFF',
                            border: '1px solid #E8E3DE',
                            borderRadius: '12px',
                            padding: '24px'
                        }}>
                            <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6B7280', marginBottom: '8px' }}>
                                {stat.label}
                            </div>
                            <div style={{ fontSize: '40px', fontWeight: 700, color: stat.color, lineHeight: 1, marginBottom: '6px' }}>
                                {stat.count}
                            </div>
                            <div style={{ fontSize: '13px', color: '#4B5563' }}>{stat.desc}</div>
                        </div>
                    ))}
                </div>

                {/* Cases table */}
                <div style={{ background: '#FFFFFF', border: '1px solid #E8E3DE', borderRadius: '12px', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#FAF8F3', borderBottom: '1px solid #E8E3DE' }}>
                                {['CASE REF', 'SUBMITTED BY', 'CATEGORY', 'AMOUNT', 'SUBMITTED', 'STATUS', 'ACTION'].map(col => (
                                    <th key={col} style={{
                                        padding: '12px 16px',
                                        textAlign: 'left',
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        letterSpacing: '0.08em',
                                        color: '#6B7280',
                                        textTransform: 'uppercase'
                                    }}>
                                        {col}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {cases.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ padding: '48px', textAlign: 'center', color: '#6B7280', fontSize: '14px' }}>
                                        No escalated cases found.
                                    </td>
                                </tr>
                            )}
                            {cases.map((c, i) => {
                                const submitter = c.profiles;
                                const date = c.created_at
                                    ? new Date(c.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                                    : '—';

                                return (
                                    <tr key={c.id} style={{ borderBottom: i < cases.length - 1 ? '1px solid #F3F1EE' : 'none' }}>
                                        <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: 600, color: '#111827' }}>{c.case_ref}</td>
                                        <td style={{ padding: '14px 16px' }}>
                                            <div style={{ fontSize: '13px', color: '#3D3733', fontWeight: 500 }}>{submitter?.full_name || '—'}</div>
                                            <div style={{ fontSize: '11px', color: '#6B7280', marginTop: '2px' }}>{submitter?.designation}</div>
                                        </td>
                                        <td style={{ padding: '14px 16px', fontSize: '13px', color: '#4B5563' }}>{c.category}</td>
                                        <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: 500, color: '#111827' }}>₹{c.claim_amount} L</td>
                                        <td style={{ padding: '14px 16px', fontSize: '12px', color: '#6B7280' }}>{date}</td>
                                        <td style={{ padding: '14px 16px' }}>{statusBadge(c.escalation_status)}</td>
                                        <td style={{ padding: '14px 16px' }}>
                                            {c.escalation_status === 'pending' ? (
                                                <button
                                                    id={`review-btn-${c.id}`}
                                                    onClick={() => openReview(c)}
                                                    style={{
                                                        background: '#1E3A5F',
                                                        color: '#FFFFFF',
                                                        fontSize: '12px',
                                                        fontFamily: "'Instrument Sans', sans-serif",
                                                        borderRadius: '6px',
                                                        padding: '6px 14px',
                                                        border: 'none',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    Review →
                                                </button>
                                            ) : (
                                                <span style={{ fontSize: '12px', color: '#6B7280' }}>Reviewed</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Review Modal */}
            {selectedCase && (
                <div
                    id="review-modal-overlay"
                    style={{
                        position: 'fixed', inset: 0,
                        background: 'rgba(0,0,0,0.5)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 100
                    }}
                    onClick={e => { if (e.target === e.currentTarget) closeModal(); }}
                >
                    <div style={{
                        background: '#FFFFFF',
                        borderRadius: '12px',
                        padding: '32px',
                        width: '600px',
                        maxWidth: 'calc(100vw - 32px)',
                        maxHeight: '80vh',
                        overflowY: 'auto',
                        position: 'relative'
                    }}>
                        {/* Modal header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                            <div>
                                <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: '22px', fontWeight: 500, color: '#111827', margin: 0 }}>
                                    Case Review
                                </h2>
                                <p style={{ fontSize: '13px', color: '#4B5563', marginTop: '4px', fontFamily: "'Instrument Sans', sans-serif" }}>
                                    {selectedCase.case_ref}
                                </p>
                            </div>
                            <button
                                id="modal-close"
                                onClick={closeModal}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: '#6B7280', lineHeight: 1, padding: '4px' }}
                            >
                                ×
                            </button>
                        </div>

                        {/* Case summary */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                            {[
                                ['Department', selectedCase.department],
                                ['Ministry', selectedCase.ministry],
                                ['Category', selectedCase.category],
                                ['Amount', `₹${selectedCase.claim_amount} L`],
                                ['Court', selectedCase.court],
                                ['Verdict', selectedCase.verdict_title]
                            ].map(([key, val]) => (
                                <div key={key} style={{ background: '#FAF8F3', borderRadius: '8px', padding: '12px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#6B7280', marginBottom: '4px' }}>
                                        {key}
                                    </div>
                                    <div style={{ fontSize: '13px', color: '#111827', fontWeight: 500 }}>{val || '—'}</div>
                                </div>
                            ))}
                        </div>

                        {/* Verdict explanation */}
                        {selectedCase.verdict_explanation && (
                            <div style={{ background: '#F0F5F2', borderLeft: '3px solid #1E3A5F', borderRadius: '0 8px 8px 0', padding: '12px 16px', marginBottom: '20px' }}>
                                <div style={{ fontSize: '11px', fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                                    Verdict Explanation
                                </div>
                                <p style={{ fontSize: '13px', color: '#3D3733', margin: 0, lineHeight: 1.6 }}>
                                    {selectedCase.verdict_explanation}
                                </p>
                            </div>
                        )}

                        {/* JUDGMENT DOCUMENT */}
                        <div style={{ borderTop: '1px solid #E8E3DE', margin: '16px 0' }}></div>
                        <div style={{ marginBottom: '20px' }}>
                            <div style={{ fontSize: '10px', fontWeight: 600, color: '#A39E99', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px', fontFamily: "'Instrument Sans', sans-serif" }}>
                                JUDGMENT DOCUMENT
                            </div>
                            {selectedCase?.judgment_file_path ? (
                                <div>
                                    {judgmentURL ? (
                                        <button
                                            onClick={() => window.open(judgmentURL, '_blank')}
                                            style={{
                                                width: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                padding: '12px 16px',
                                                background: '#F0F5F2',
                                                border: '1px solid #DDD9D4',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                marginBottom: '6px'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontSize: '18px' }}>📄</span>
                                                <span style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '14px', color: '#1A1714', fontWeight: 500 }}>
                                                    View Judgment Copy
                                                </span>
                                            </div>
                                            <span style={{ color: '#A39E99', fontSize: '14px' }}>↗</span>
                                        </button>
                                    ) : (
                                        <div style={{ padding: '10px 14px', background: '#F9F7F4', borderRadius: '6px', fontFamily: "'Instrument Sans', sans-serif", fontSize: '13px', color: '#A39E99' }}>
                                            Generating secure link...
                                        </div>
                                    )}
                                    <div style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '11px', color: '#A39E99', marginTop: '4px' }}>
                                        Signed URL · Expires in 1 hour · Secure access only
                                    </div>
                                </div>
                            ) : (
                                <div style={{ background: '#FEF3C7', border: '1px solid #EF9F27', borderRadius: '6px', padding: '12px 16px' }}>
                                    <p style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '13px', color: '#92500B', margin: 0 }}>
                                        No judgment copy was uploaded by the submitting officer. Your decision must be based on the case summary below.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* OFFICER'S CASE SUMMARY */}
                        <div style={{ borderTop: '1px solid #E8E3DE', margin: '16px 0' }}></div>
                        <div style={{ marginBottom: '24px' }}>
                            <div style={{ fontSize: '10px', fontWeight: 600, color: '#A39E99', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px', fontFamily: "'Instrument Sans', sans-serif" }}>
                                OFFICER'S CASE SUMMARY
                            </div>
                            {selectedCase?.case_summary ? (
                                <div>
                                    <div style={{ background: '#F9F7F4', border: '1px solid #DDD9D4', borderRadius: '8px', padding: '16px 20px', marginBottom: '8px' }}>
                                        <p style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '14px', color: '#1A1714', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap' }}>
                                            {selectedCase.case_summary}
                                        </p>
                                    </div>
                                    <div style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '11px', color: '#A39E99' }}>
                                        {selectedCase.case_summary.trim().split(/\s+/).filter(Boolean).length} words
                                    </div>
                                </div>
                            ) : selectedCase?.judgment_file_path ? (
                                <div style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '13px', color: '#A39E99', fontStyle: 'italic', padding: '8px 0' }}>
                                    No written summary provided — refer to the uploaded judgment document above.
                                </div>
                            ) : (
                                <div style={{ background: '#FEE2E2', border: '1px solid #F09595', borderRadius: '6px', padding: '12px 16px' }}>
                                    <p style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '13px', color: '#991B1B', margin: 0 }}>
                                        Neither a judgment copy nor a case summary was provided. Exercise additional caution when making this decision.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* RULE ENGINE FINDINGS */}
                        <div style={{ borderTop: '1px solid #E8E3DE', margin: '16px 0' }}></div>
                        <div style={{ marginBottom: '24px' }}>
                            <div style={{ fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#A39E99', marginBottom: '10px', fontFamily: "'Instrument Sans', sans-serif" }}>
                                RULE ENGINE FINDINGS
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {selectedCase?.layers && Object.entries(selectedCase.layers).map(([key, layer]) => (
                                    <div key={key} style={{ padding: '10px 0', borderBottom: '1px solid #E8E3DE' }}>
                                        <div style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '10px', fontWeight: 600, color: layer.triggered ? '#92500B' : '#A39E99', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '4px' }}>
                                            {layer.label || `LAYER ${parseInt(key) + 1}`}
                                            {layer.triggered && ' ← TRIGGERED'}
                                        </div>
                                        <div style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '13px', color: '#1A1714', lineHeight: 1.6, marginBottom: '4px' }}>
                                            {layer.explanation || layer.result}
                                        </div>
                                        <div style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '11px', color: '#A39E99', fontStyle: 'italic' }}>
                                            {layer.source || 'Rule Engine'}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Review form */}
                        <div style={{ borderTop: '1px solid #E8E3DE', paddingTop: '24px' }}>
                            <div style={{ fontSize: '13px', color: '#3D3733', fontWeight: 500, marginBottom: '12px' }}>
                                Decision
                            </div>
                            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                                <button
                                    id="decision-approve"
                                    onClick={() => setDecision('approved')}
                                    style={{
                                        flex: 1,
                                        background: '#EAF3DE',
                                        border: `2px solid ${decision === 'approved' ? '#3B7A16' : 'transparent'}`,
                                        borderRadius: '8px',
                                        padding: '12px 24px',
                                        fontSize: '14px',
                                        fontWeight: 500,
                                        color: '#3B7A16',
                                        cursor: 'pointer',
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        transition: 'border-color 0.2s'
                                    }}
                                >
                                    ✓ Approve Appeal
                                </button>
                                <button
                                    id="decision-reject"
                                    onClick={() => setDecision('rejected')}
                                    style={{
                                        flex: 1,
                                        background: '#FEE2E2',
                                        border: `2px solid ${decision === 'rejected' ? '#991B1B' : 'transparent'}`,
                                        borderRadius: '8px',
                                        padding: '12px 24px',
                                        fontSize: '14px',
                                        fontWeight: 500,
                                        color: '#991B1B',
                                        cursor: 'pointer',
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        transition: 'border-color 0.2s'
                                    }}
                                >
                                    ✕ Reject Appeal
                                </button>
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '13px', color: '#3D3733', fontWeight: 500, marginBottom: '8px' }}>
                                    Reason for decision (required)
                                </label>
                                <textarea
                                    id="review-reason"
                                    rows={4}
                                    value={reason}
                                    onChange={e => setReason(e.target.value)}
                                    placeholder="Provide your reasoning for this decision..."
                                    style={{
                                        width: '100%',
                                        border: '1px solid #D4CFC9',
                                        borderRadius: '6px',
                                        padding: '10px 12px',
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        fontSize: '14px',
                                        color: '#111827',
                                        resize: 'vertical',
                                        outline: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>

                            <button
                                id="submit-review"
                                onClick={() => submitReview(selectedCase.id, decision, reason)}
                                disabled={!decision || !reason.trim() || submitting}
                                style={{
                                    width: '100%',
                                    background: (!decision || !reason.trim() || submitting) ? '#6B7280' : '#1E3A5F',
                                    color: '#FFFFFF',
                                    fontFamily: "'Instrument Sans', sans-serif",
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    borderRadius: '7px',
                                    padding: '13px',
                                    border: 'none',
                                    cursor: (!decision || !reason.trim() || submitting) ? 'not-allowed' : 'pointer',
                                    transition: 'background 0.2s'
                                }}
                            >
                                {submitting ? 'Submitting...' : 'Submit Decision'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
