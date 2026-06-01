import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

// ─── Intelligence card config ─────────────────────────────────────────────────
const CARD_CONFIG = [
    { id: 'compliance', label: 'Policy Compliance',   value: '92%',      accent: '#C9A66B', pos: { top: '19%',    left:  '4%'  }, delay: 0.8 },
    { id: 'similar',    label: 'Similar Cases',        value: '17 Found', accent: '#D6B77A', pos: { top: '14%',    right: '4%'  }, delay: 1.8 },
    { id: 'risk',       label: 'Litigation Risk',      value: 'Low',      accent: '#C9A66B', pos: { bottom: '24%', left:  '5%'  }, delay: 2.8 },
    { id: 'adr',        label: 'ADR Suitability',      value: 'High',     accent: '#D6B77A', pos: { bottom: '22%', right: '5%'  }, delay: 3.6 },
    { id: 'const',      label: 'Constitutional',       value: 'Detected', accent: '#C9A66B', pos: { top: '50%',    left:  '2%', transform: 'translateY(-50%)' }, delay: 4.4 },
    { id: 'threshold',  label: 'Monetary Threshold',   value: 'Passed',   accent: '#D6B77A', pos: { top: '50%',    right: '2%', transform: 'translateY(-50%)' }, delay: 5.2 },
];

function IntelCard({ label, value, accent, style, delay }) {
    return (
        <div style={{
            position: 'absolute',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            background: 'rgba(11,31,58,0.50)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '9px',
            padding: '11px 15px',
            minWidth: '128px',
            animation: `floatCard 7s ease-in-out ${delay}s infinite`,
            opacity: 0,
            animationFillMode: 'forwards',
            pointerEvents: 'none',
            zIndex: 5,
            ...style
        }}>
            <div style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '9.5px', textTransform: 'uppercase', letterSpacing: '0.09em', color: 'rgba(255,255,255,0.58)', marginBottom: '5px' }}>
                {label}
            </div>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: '17px', fontWeight: 500, color: accent || '#FFFFFF', lineHeight: 1 }}>
                {value}
            </div>
        </div>
    );
}

export default function ScrollNarrative({ setCurrentPage }) {
    const containerRef = useRef(null);
    const [ctaHovered, setCtaHovered] = useState(false);
    const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });

    const scrollToSection2 = () => document.getElementById('section2')?.scrollIntoView({ behavior: 'smooth' });

    // ─── Scroll Interpolation States (0.00 - 1.00) ───────────────────────────
    
    // State 1: Initial Hero -> Ghosted Background
    const heroOpacity = useTransform(scrollYProgress, [0.00, 0.08, 0.10, 0.84, 0.86], [1, 1, 0.12, 0.12, 0]);
    const heroScale = useTransform(scrollYProgress, [0.08, 0.12], [1, 0.95]);
    const heroFilter = useTransform(scrollYProgress, [0.08, 0.12], ["blur(0px)", "blur(3px)"]);
    const heroPointerEvents = useTransform(scrollYProgress, v => v > 0.08 ? 'none' : 'auto');
    
    // State 2: Article 14
    const ch2Op = useTransform(scrollYProgress, [0.11, 0.14, 0.18, 0.21], [0, 1, 1, 0]);
    // State 3: Article 21
    const ch3Op = useTransform(scrollYProgress, [0.22, 0.25, 0.29, 0.32], [0, 1, 1, 0]);
    // State 4: Article 226
    const ch4Op = useTransform(scrollYProgress, [0.33, 0.36, 0.40, 0.43], [0, 1, 1, 0]);
    // State 5: NLP
    const ch5Op = useTransform(scrollYProgress, [0.44, 0.47, 0.51, 0.54], [0, 1, 1, 0]);
    // State 6: ADR
    const ch6Op = useTransform(scrollYProgress, [0.55, 0.58, 0.62, 0.65], [0, 1, 1, 0]);
    // State 7: Responsible Litigant
    const ch7Op = useTransform(scrollYProgress, [0.66, 0.69, 0.73, 0.76], [0, 1, 1, 0]);
    // State 8: Monetary Threshold
    const ch8Op = useTransform(scrollYProgress, [0.77, 0.80, 0.84, 0.86], [0, 1, 1, 0]);

    // State 10: Merge Moment Reveal
    const logoOpacity = useTransform(scrollYProgress, [0.86, 0.88], [0, 1]);

    // State 11: Product Reveal
    const laptopOpacity = useTransform(scrollYProgress, [0.88, 0.90], [0, 1]);
    const laptopY = useTransform(scrollYProgress, [0.88, 0.94], [80, 0]);
    const laptopScale = useTransform(scrollYProgress, [0.88, 0.94], [0.95, 1]);

    const ChapterText = ({ opacity, eyebrow, title, desc }) => (
        <motion.div style={{ opacity }} className={`absolute inset-0 flex flex-col justify-center items-center text-center px-6 pointer-events-none`}>
            <div className="max-w-[700px]">
                {eyebrow && <div className="font-body text-[12px] uppercase tracking-[0.2em] text-[#C9A66B] mb-4">{eyebrow}</div>}
                <div className="font-headline-lg text-[48px] md:text-[64px] font-medium text-[#FFFFFF] leading-[1.1] mb-6">{title}</div>
                {desc && <div className="font-body text-[20px] text-[rgba(255,255,255,0.7)] leading-[1.6]">{desc}</div>}
            </div>
        </motion.div>
    );

    return (
        <div ref={containerRef} className="relative w-full" style={{ height: '900vh', backgroundColor: '#0B1F3A' }}>
            
            <style>{`
                @keyframes wordFadeIn { to { opacity:1; transform:translateY(0); } }
                @keyframes lineGrow   { to { clip-path:inset(0 0% 0 0); } }
                @keyframes auroraA {
                    0%   { transform:translate(-50%,-50%) scale(1)    rotate(0deg); }
                    33%  { transform:translate(-48%,-52%) scale(1.04) rotate(2deg); }
                    66%  { transform:translate(-52%,-48%) scale(0.97) rotate(-2deg); }
                    100% { transform:translate(-50%,-50%) scale(1)    rotate(0deg); }
                }
                @keyframes auroraB {
                    0%   { transform:translate(-50%,-50%) scale(1)    rotate(0deg); }
                    40%  { transform:translate(-51%,-49%) scale(1.06) rotate(-3deg); }
                    80%  { transform:translate(-49%,-51%) scale(0.96) rotate(3deg); }
                    100% { transform:translate(-50%,-50%) scale(1)    rotate(0deg); }
                }
                @keyframes floatCard {
                    0%   { opacity:0;    transform:translateY(6px);  }
                    10%  { opacity:0.25; }
                    50%  { opacity:0.35; transform:translateY(-7px); }
                    90%  { opacity:0.25; }
                    100% { opacity:0;    transform:translateY(6px);  }
                }
                @keyframes badgePulse {
                    0%,100% { box-shadow:0 0 0 0   rgba(168,196,160,0);    }
                    50%     { box-shadow:0 0 0 5px rgba(168,196,160,0.05); }
                }
                @keyframes scrollBounce {
                    0%,100% { transform:translateY(0) translateX(-50%);  opacity:0.38; }
                    50%     { transform:translateY(5px) translateX(-50%); opacity:0.85; }
                }
                .scroll-chevron { animation:scrollBounce 2.6s ease-in-out infinite; }
            `}</style>

            <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center pt-[64px]">
                
                {/* ── Persistent Aurora Background ── */}
                <div style={{ position:'absolute', inset:0, zIndex:0, pointerEvents:'none', backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.032'/%3E%3C/svg%3E")`, backgroundRepeat:'repeat', backgroundSize:'256px 256px', opacity:0.4 }} />
                <div style={{ position:'absolute', top:'44%', left:'50%', width:'1020px', height:'700px', borderRadius:'50%', background:'radial-gradient(ellipse at 50% 38%, rgba(23,59,108,0.38) 0%, rgba(30,58,95,0.20) 28%, rgba(11,31,58,0.09) 52%, transparent 72%)', transform:'translate(-50%,-50%)', animation:'auroraA 24s ease-in-out infinite', pointerEvents:'none', zIndex:1 }} />
                <div style={{ position:'absolute', top:'40%', left:'50%', width:'580px', height:'440px', borderRadius:'50%', background:'radial-gradient(ellipse at 50% 44%, rgba(201,166,107,0.12) 0%, rgba(214,183,122,0.06) 38%, transparent 68%)', transform:'translate(-50%,-50%)', animation:'auroraB 19s ease-in-out infinite', pointerEvents:'none', zIndex:1 }} />
                <div style={{ position:'absolute', top:'50%', left:'50%', width:'660px', height:'300px', borderRadius:'50%', background:'radial-gradient(ellipse at center, rgba(201,166,107,0.046) 0%, transparent 60%)', transform:'translate(-50%,-50%)', animation:'auroraA 32s ease-in-out infinite reverse', pointerEvents:'none', zIndex:1 }} />
                <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 46%, transparent 38%, rgba(11,31,58,0.60) 100%)', pointerEvents:'none', zIndex:1 }} />

                {/* ── Persistent Floating Cards ── */}
                <div className="hidden lg:block z-10">
                    {CARD_CONFIG.map(c => <IntelCard key={c.id} label={c.label} value={c.value} accent={c.accent} delay={c.delay} style={c.pos} />)}
                </div>

                {/* ── State 1: Initial Hero Content -> Ghosted Foundation ── */}
                <motion.div style={{ opacity: heroOpacity, scale: heroScale, filter: heroFilter, pointerEvents: heroPointerEvents }} className="absolute inset-0 flex flex-col justify-center items-center max-w-[760px] mx-auto w-full z-20 px-5 text-center">
                    <div style={{ opacity:0, animation:'wordFadeIn 0.7s ease 0.05s forwards' }}>
                        <div style={{ display:'inline-flex', alignItems:'center', gap:'7px', border:'1px solid rgba(255,255,255,0.18)', borderRadius:'20px', padding:'5px 14px 5px 10px', marginBottom:'24px', animation:'badgePulse 5s ease-in-out infinite', background:'rgba(11,31,58,0.42)', backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)' }}>
                            <span style={{ display:'inline-block', width:'6px', height:'6px', borderRadius:'50%', background:'#C9A66B', boxShadow:'0 0 5px rgba(201,166,107,0.55)' }} />
                            <span style={{ fontFamily:"'Instrument Sans', sans-serif", fontSize:'11px', letterSpacing:'0.07em', textTransform:'uppercase', color:'rgba(255,255,255,0.82)', fontWeight:500 }}>
                                Policy Intelligence Engine
                            </span>
                        </div>
                    </div>
                    <div className="font-body text-[11px] uppercase tracking-[0.1em] text-[rgba(255,255,255,0.7)] mb-4" style={{ opacity:0, animation:'wordFadeIn 0.6s ease 0.18s forwards' }}>
                        NATIONAL LITIGATION POLICY OPERATIONALISED
                    </div>
                    <h1 className="font-headline-lg text-[40px] md:text-[72px] font-medium text-[#FFFFFF] leading-[1.1] mb-6">
                        {["Justice","delayed","is","justice","denied."].map((word, i) => (
                            <span key={i} style={{ display:'inline-block', opacity:0, transform:'translateY(20px)', animation:`wordFadeIn 0.5s cubic-bezier(0.22,1,0.36,1) ${0.25 + i * 0.1}s forwards` }}>
                                {word}&nbsp;{i === 2 && <br />}
                            </span>
                        ))}
                    </h1>
                    <div style={{ width:'80px', height:'2px', background:'#C9A66B', margin:'28px auto', clipPath:'inset(0 100% 0 0)', animation:'lineGrow 0.8s cubic-bezier(0.22,1,0.36,1) 0.95s forwards' }} />
                    <p className="font-body text-[20px] text-[rgba(255,255,255,0.7)] max-w-[560px] mx-auto leading-[1.6]" style={{ opacity:0, animation:'wordFadeIn 0.6s ease 1.05s forwards' }}>
                        TechForJustice helps government officers make principled, policy-compliant decisions on litigation — reducing court pendency and taxpayer waste.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center items-center mt-[40px] gap-[12px]" style={{ opacity:0, animation:'wordFadeIn 0.6s ease 1.25s forwards' }}>
                        <button
                            onClick={() => setCurrentPage('newcase')}
                            onMouseEnter={() => setCtaHovered(true)}
                            onMouseLeave={() => setCtaHovered(false)}
                            style={{
                                background: '#FFFFFF', color: '#0B1F3A', fontFamily:"'Instrument Sans', sans-serif", fontSize:'14px', fontWeight:600,
                                borderRadius:'7px', padding:'13px 28px', border:'none', cursor:'pointer', whiteSpace:'nowrap',
                                transform: ctaHovered ? 'translateY(-2px) scale(1.015)' : 'translateY(0) scale(1)',
                                boxShadow: ctaHovered ? '0 12px 40px rgba(0,0,0,0.28), 0 0 0 1px rgba(201,166,107,0.22)' : '0 2px 10px rgba(0,0,0,0.16)',
                                transition:'transform 0.4s cubic-bezier(0.22,1,0.36,1), box-shadow 0.4s ease'
                            }}>
                            Enter Platform →
                        </button>
                        <button
                            onClick={scrollToSection2}
                            style={{
                                background:'transparent', border:'1px solid #C9A66B', color:'#FFFFFF', fontFamily:"'Instrument Sans', sans-serif",
                                fontSize:'14px', borderRadius:'7px', padding:'13px 28px', cursor:'pointer', whiteSpace:'nowrap', transition:'background 0.25s, border-color 0.25s'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(201,166,107,0.12)'; e.currentTarget.style.borderColor = '#D6B77A'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#C9A66B'; }}>
                            Read the Policy ↓
                        </button>
                    </div>
                    
                    {/* Scroll Indicator */}
                    <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 text-[rgba(255,255,255,0.5)] scroll-chevron z-10 pointer-events-none">
                        <span className="material-symbols-outlined">expand_more</span>
                    </div>
                </motion.div>

                {/* ── Chapters 2-8: Typography States ── */}
                <div className="relative z-20 w-full h-full pointer-events-none">
                    <ChapterText opacity={ch2Op} title="ARTICLE 14" desc="Right to Equality" />
                    <ChapterText opacity={ch3Op} title="ARTICLE 21" desc="Right to Life and Personal Liberty" />
                    <ChapterText opacity={ch4Op} title="ARTICLE 226" desc="Constitutional Writ Jurisdiction" />
                    <ChapterText opacity={ch5Op} title="NATIONAL LITIGATION POLICY" eyebrow="OPERATIONAL FRAMEWORK" />
                    <ChapterText opacity={ch6Op} title="ADR BEFORE LITIGATION" desc="Alternative Dispute Resolution. A smarter path to justice." />
                    <ChapterText opacity={ch7Op} title="RESPONSIBLE LITIGANT DOCTRINE" desc="Government must litigate responsibly." />
                    <ChapterText opacity={ch8Op} title="MONETARY THRESHOLD RULES" desc="Not every dispute belongs in court." />
                </div>

                <motion.div style={{ opacity: logoOpacity }} className="absolute top-[15%] left-0 w-full flex flex-col items-center z-40 text-center pointer-events-none">
                    <div className="font-headline-lg text-[32px] md:text-[48px] font-medium tracking-tight text-[#FFFFFF] mb-2">TECHFORJUSTICE</div>
                    <div className="font-body text-[14px] md:text-[16px] text-[#C9A66B] tracking-wide uppercase">Operationalizing Constitutional Principles Through Intelligence.</div>
                </motion.div>

                {/* ── State 11: Pure CSS Enterprise Laptop Mockup ── */}
                <motion.div style={{ opacity: laptopOpacity, y: laptopY, scale: laptopScale }} className="absolute bottom-[5%] md:bottom-[10%] w-full max-w-[900px] z-50 px-4 pointer-events-none">
                    <div className="relative mx-auto" style={{ aspectRatio: '16/10', perspective: '1000px' }}>
                        <div className="absolute inset-0 bg-[#1A1A1A] rounded-[24px] border-[4px] border-[#333333] shadow-2xl overflow-hidden flex flex-col transform-gpu">
                            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#000] border-[0.5px] border-[#333]" />
                            <div className="mt-6 mx-2 mb-2 flex-grow bg-[#F7F8FA] rounded-[12px] overflow-hidden flex flex-col relative border border-[#2A2A2A]">
                                <div className="h-10 border-b border-[#E5E7EB] bg-white flex items-center px-4 justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 rounded-md bg-[#173B6C] flex items-center justify-center">
                                            <div className="w-2 h-2 bg-[#C9A66B] rounded-full" />
                                        </div>
                                        <span className="text-[12px] font-semibold text-[#111827]">Case TFJ-2026-892</span>
                                    </div>
                                    <div className="text-[11px] text-[#6B7280] font-medium bg-[#F3F4F6] px-2 py-1 rounded">Analysis Complete</div>
                                </div>
                                <div className="flex-grow p-4 grid grid-cols-3 gap-4 bg-[#F7F8FA]">
                                    <div className="col-span-2 grid grid-cols-2 gap-3">
                                        {[
                                            { label: 'Policy Compliance', val: '92%', color: '#15803D' },
                                            { label: 'ADR Suitability', val: 'High', color: '#B45309' },
                                            { label: 'Similar Cases Found', val: '17', color: '#1E40AF' },
                                            { label: 'Constitutional Review', val: 'Passed', color: '#15803D' },
                                            { label: 'Litigation Risk', val: 'Low', color: '#15803D' },
                                            { label: 'Threshold Status', val: 'Verified', color: '#6B7280' }
                                        ].map(ind => (
                                            <div key={ind.label} className="bg-white p-3 rounded-lg border border-[#E5E7EB] flex flex-col justify-center shadow-sm">
                                                <div className="text-[10px] uppercase tracking-wider text-[#6B7280] mb-1">{ind.label}</div>
                                                <div className="text-[16px] font-semibold" style={{ color: ind.color }}>{ind.val}</div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="col-span-1 bg-white p-4 rounded-lg border border-[#FCA5A5] flex flex-col justify-between shadow-sm relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-16 h-16 bg-[#FEF2F2] rounded-bl-full -z-10" />
                                        <div>
                                            <div className="text-[11px] uppercase tracking-wider text-[#991B1B] font-semibold mb-2">Final Recommendation</div>
                                            <div className="text-[24px] font-bold text-[#7F1D1D] leading-tight tracking-tight">DO NOT<br/>APPEAL</div>
                                        </div>
                                        <div className="mt-4 pt-3 border-t border-[#FEE2E2]">
                                            <div className="text-[11px] text-[#991B1B] font-medium">Proceeding contradicts NLP Section 4.2.</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="absolute -bottom-4 left-[-2%] right-[-2%] h-4 bg-[#666666] rounded-b-[12px] border-t border-[#888] shadow-lg flex justify-center">
                            <div className="w-32 h-1 bg-[#444] rounded-b-md" />
                        </div>
                    </div>
                </motion.div>

            </div>
        </div>
    );
}
