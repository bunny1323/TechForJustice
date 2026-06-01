import React, { useState, useEffect, useRef } from 'react';
import NavBar from './NavBar';
import ScrollNarrative from './ScrollNarrative';

function useScrollAnimation() {
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-visible');
                    }
                });
            },
            { threshold: 0.15 }
        );

        const elements = document.querySelectorAll('.animate-on-scroll');
        elements.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, []);
}

function useCounter(target, duration = 2000, isVisible = false) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!isVisible) return;
        let start = 0;
        const increment = target / (duration / 16);
        const timer = setInterval(() => {
            start += increment;
            if (start >= target) {
                setCount(target);
                clearInterval(timer);
            } else {
                setCount(Math.floor(start));
            }
        }, 16);
        return () => clearInterval(timer);
    }, [isVisible, target, duration]);

    return count;
}

export default function Landing({ setCurrentPage }) {
    const [scrolled,    setScrolled]    = useState(false);

    useScrollAnimation();

    useEffect(() => {
        const h = () => setScrolled(window.scrollY > 80);
        window.addEventListener('scroll', h);
        return () => window.removeEventListener('scroll', h);
    }, []);

    const scrollToSection2 = () => document.getElementById('section2').scrollIntoView({ behavior: 'smooth' });

    const statsRef = useRef(null);
    const [statsVisible, setStatsVisible] = useState(false);
    useEffect(() => {
        const obs = new IntersectionObserver(
            ([e]) => { if (e.isIntersecting) { setStatsVisible(true); obs.disconnect(); } },
            { threshold: 0.3 }
        );
        if (statsRef.current) obs.observe(statsRef.current);
        return () => obs.disconnect();
    }, []);

    const stat1 = useCounter(45,   2000, statsVisible);
    const stat2 = useCounter(46,   2000, statsVisible);
    const stat3 = useCounter(2000, 2200, statsVisible);
    const stat4 = useCounter(14,   1800, statsVisible);

    return (
        <div className="w-full bg-[#0B1F3A] min-h-screen text-[#111827]">
            <style>{`
                .animate-on-scroll { opacity:0; transform:translateY(24px); transition:opacity 0.7s ease, transform 0.7s ease; }
                .animate-visible   { opacity:1 !important; transform:translateY(0) !important; }
                .delay-1 { transition-delay:0.12s !important; }
                .delay-2 { transition-delay:0.24s !important; }
                .delay-3 { transition-delay:0.36s !important; }
                .delay-4 { transition-delay:0.48s !important; }
            `}</style>

            <NavBar currentPage="landing" setCurrentPage={setCurrentPage} scrolled={scrolled} />

            {/* ══════════════════════════════════════
                SCROLL NARRATIVE SEQUENCE (Now Contains Hero)
            ═══════════════════════════════════════ */}
            <ScrollNarrative setCurrentPage={setCurrentPage} />

            {/* SECTION 2 — THE CRISIS IN NUMBERS */}
            <section id="section2" className="py-[64px] md:py-[96px] px-[20px]" style={{ backgroundColor: '#FAF8F3' }}>
                <div className="max-w-[1100px] mx-auto w-full" ref={statsRef}>
                    <div className="text-center font-body text-[11px] uppercase tracking-[0.1em] text-[#6B7280] mb-4">
                        THE SCALE OF THE PROBLEM
                    </div>
                    <h2 className="text-center font-headline text-[32px] md:text-[44px] font-medium text-[#111827] max-w-[640px] mx-auto mb-[16px] leading-tight">
                        India's courts are drowning.<br />The government is responsible.
                    </h2>
                    <p className="text-center font-body text-[16px] text-[#4B5563] max-w-[560px] mx-auto mb-[64px]">
                        These are not projections. These are today's numbers.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-[48px] md:gap-0 items-start text-center md:divide-x divide-[#E5E7EB] mt-8">
                        <div className="flex flex-col px-8 relative animate-on-scroll">
                            <div className="w-[32px] h-[2px] bg-[#C9A66B] mb-6 mx-auto"></div>
                            <div className="font-headline text-[36px] md:text-[48px] font-medium text-[#0B1F3A] mb-3 leading-none tracking-tight">{(stat1 / 10).toFixed(1)}Cr+</div>
                            <div className="font-body text-[15px] text-[#4B5563] leading-snug mb-3">Cases pending in Indian courts</div>
                            <div className="font-body text-[11px] text-[#6B7280] uppercase tracking-wider">Ministry of Law & Justice, 2024</div>
                        </div>
                        <div className="flex flex-col px-8 relative animate-on-scroll delay-1">
                            <div className="w-[32px] h-[2px] bg-[#C9A66B] mb-6 mx-auto"></div>
                            <div className="font-headline text-[36px] md:text-[48px] font-medium text-[#0B1F3A] mb-3 leading-none tracking-tight">{stat2}%</div>
                            <div className="font-body text-[15px] text-[#4B5563] leading-snug mb-3">Of all pendency caused by government litigation</div>
                            <div className="font-body text-[11px] text-[#6B7280] uppercase tracking-wider">National Judicial Data Grid</div>
                        </div>
                        <div className="flex flex-col px-8 relative animate-on-scroll delay-2">
                            <div className="w-[32px] h-[2px] bg-[#C9A66B] mb-6 mx-auto"></div>
                            <div className="font-headline text-[36px] md:text-[48px] font-medium text-[#0B1F3A] mb-3 leading-none tracking-tight">₹{stat3}Cr+</div>
                            <div className="font-body text-[15px] text-[#4B5563] leading-snug mb-3">Spent annually on government legal fees</div>
                            <div className="font-body text-[11px] text-[#6B7280] uppercase tracking-wider">CAG Report 2023</div>
                        </div>
                        <div className="flex flex-col px-8 relative animate-on-scroll delay-3">
                            <div className="w-[32px] h-[2px] bg-[#C9A66B] mb-6 mx-auto"></div>
                            <div className="font-headline text-[36px] md:text-[48px] font-medium text-[#0B1F3A] mb-3 leading-none tracking-tight">{stat4} Yrs</div>
                            <div className="font-body text-[15px] text-[#4B5563] leading-snug mb-3">Average wait for justice in complex civil matters</div>
                            <div className="font-body text-[11px] text-[#6B7280] uppercase tracking-wider">DAKSH India Study</div>
                        </div>
                    </div>
                    <div className="animate-on-scroll delay-4 bg-[#1E3A5F] rounded-[10px] p-[28px] md:px-[40px] max-w-[860px] mx-auto mt-[64px] text-center">
                        <div className="font-headline italic text-[18px] md:text-[22px] text-[#FAF8F3] mb-4">
                            "The government is not just a litigant — it is the largest single cause of judicial pendency in India."
                        </div>
                        <div className="font-body text-[13px] text-[#C9A66B]">
                            — National Litigation Policy, 2010
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 3 — WHAT IS THE NLP */}
            <section className="py-[64px] md:py-[96px] px-[20px]" style={{ backgroundColor: '#FFFFFF' }}>
                <div className="max-w-[1100px] mx-auto w-full flex flex-col md:flex-row gap-[40px] md:gap-[80px]">
                    <div className="w-full md:w-[40%] animate-on-scroll relative overflow-hidden rounded-[10px] p-6 -mx-6 md:mx-0">
                        <div style={{
                            position: 'absolute',
                            inset: 0,
                            backgroundImage: 'url(https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80)',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            opacity: 0.25,
                            borderRadius: '10px',
                            pointerEvents: 'none',
                            zIndex: 0
                        }} />
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <div className="font-body text-[11px] uppercase tracking-[0.1em] text-[#6B7280] mb-4">
                                THE POLICY
                            </div>
                            <h2 className="font-headline text-[32px] md:text-[38px] font-medium text-[#111827] leading-[1.2] mb-5">
                                The National Litigation Policy exists. It just isn't enforced.
                            </h2>
                            <p className="font-body text-[16px] text-[#4B5563] leading-[1.7]">
                                Since 2010, India has had a National Litigation Policy directing government departments to act as responsible litigants — not filing frivolous appeals, pursuing ADR, and respecting monetary thresholds. The policy is sound. The infrastructure to follow it has never existed. Until now.
                            </p>
                            <div className="mt-[32px] border-l-[3px] border-[#1E3A5F] bg-[rgba(249,247,244,0.8)] rounded-r-[4px] p-[12px_16px]">
                                <div className="font-headline text-[28px] text-[#1E3A5F] mb-1">15 Years</div>
                                <div className="font-body text-[13px] text-[#4B5563]">The NLP has existed without operational infrastructure</div>
                            </div>
                        </div>
                    </div>
                    <div className="w-full md:w-[60%] flex flex-col gap-[12px]">
                        <div className="animate-on-scroll delay-1 bg-[#FAF8F3] border border-[#E5E7EB] rounded-[10px] p-[20px] md:p-[24px]">
                            <div className="font-body text-[10px] uppercase text-[#6B7280] mb-2">NLP §4.2</div>
                            <h3 className="font-body text-[15px] font-medium text-[#111827] mb-2">Monetary Thresholds</h3>
                            <p className="font-body text-[14px] text-[#4B5563] leading-[1.6]">
                                Appeals below prescribed monetary limits must not be filed. Income tax matters below ₹10 lakhs. Service matters below ₹2 lakhs. These rules exist — but are routinely ignored.
                            </p>
                        </div>
                        <div className="animate-on-scroll delay-2 bg-[#FAF8F3] border border-[#E5E7EB] rounded-[10px] p-[20px] md:p-[24px]">
                            <div className="font-body text-[10px] uppercase text-[#6B7280] mb-2">NLP §6</div>
                            <h3 className="font-body text-[15px] font-medium text-[#111827] mb-2">ADR Before Litigation</h3>
                            <p className="font-body text-[14px] text-[#4B5563] leading-[1.6]">
                                The government must exhaust alternative dispute resolution before approaching courts. Mediation, Lok Adalat, and settlement committees exist precisely for this — but officers default to courts.
                            </p>
                        </div>
                        <div className="animate-on-scroll delay-3 bg-[#FAF8F3] border border-[#E5E7EB] rounded-[10px] p-[20px] md:p-[24px]">
                            <div className="font-body text-[10px] uppercase text-[#6B7280] mb-2">NLP §5.3</div>
                            <h3 className="font-body text-[15px] font-medium text-[#111827] mb-2">Responsible Litigant Doctrine</h3>
                            <p className="font-body text-[14px] text-[#4B5563] leading-[1.6]">
                                Where departments have consistently lost on a legal point, they must not continue filing appeals on the same question. The government is not an ordinary litigant.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 4 — HOW TECHFORJUSTICE WORKS */}
            <section className="py-[64px] md:py-[96px] px-[20px]" style={{ backgroundColor: '#FAF8F3' }}>
                <div className="max-w-[1100px] mx-auto w-full">
                    <div className="text-center font-body text-[11px] uppercase tracking-[0.1em] text-[#C9A66B] mb-4">
                        THE SOLUTION
                    </div>
                    <h2 className="text-center font-headline text-[32px] md:text-[44px] text-[#111827] max-w-[640px] mx-auto mb-[16px] leading-tight">
                        Four layers of policy intelligence. One clear answer.
                    </h2>
                    <p className="text-center font-body text-[16px] text-[#4B5563] max-w-[520px] mx-auto mb-[64px]">
                        Every case passes through four rule-based layers grounded in the NLP and constitutional law.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-[20px]">
                        <div className="animate-on-scroll delay-1 bg-[#FFFFFF] border border-[#E5E7EB] rounded-[16px] p-[28px_24px] shadow-sm">
                            <div className="font-headline text-[40px] text-[#1E3A5F]">01</div>
                            <h3 className="font-body text-[15px] font-medium text-[#111827] mt-[12px] mb-[8px]">Monetary Threshold</h3>
                            <p className="font-body text-[14px] text-[#4B5563] leading-[1.6] mb-[12px]">
                                Cases below NLP-prescribed limits are automatically barred. No officer discretion. No exceptions except constitutional questions.
                            </p>
                            <div className="font-body text-[11px] text-[#6B7280]">Source: NLP 2010 §4.2</div>
                        </div>
                        <div className="animate-on-scroll delay-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-[16px] p-[28px_24px] shadow-sm">
                            <div className="font-headline text-[40px] text-[#1E3A5F]">02</div>
                            <h3 className="font-body text-[15px] font-medium text-[#111827] mt-[12px] mb-[8px]">Constitutional Override</h3>
                            <p className="font-body text-[14px] text-[#4B5563] leading-[1.6] mb-[12px]">
                                Cases raising constitutional questions or affecting public interest are escalated to senior officers — regardless of monetary value.
                            </p>
                            <div className="font-body text-[11px] text-[#6B7280]">Source: NLP 2010 §3.1</div>
                        </div>
                        <div className="animate-on-scroll delay-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-[16px] p-[28px_24px] shadow-sm">
                            <div className="font-headline text-[40px] text-[#1E3A5F]">03</div>
                            <h3 className="font-body text-[15px] font-medium text-[#111827] mt-[12px] mb-[8px]">ADR Suitability</h3>
                            <p className="font-body text-[14px] text-[#4B5563] leading-[1.6] mb-[12px]">
                                Eligible cases are evaluated for ADR routing based on dispute type and party willingness — before any court filing is recommended.
                            </p>
                            <div className="font-body text-[11px] text-[#6B7280]">Source: NLP 2010 §6</div>
                        </div>
                        <div className="animate-on-scroll delay-4 bg-[#FFFFFF] border border-[#E5E7EB] rounded-[16px] p-[28px_24px] shadow-sm">
                            <div className="font-headline text-[40px] text-[#1E3A5F]">04</div>
                            <h3 className="font-body text-[15px] font-medium text-[#111827] mt-[12px] mb-[8px]">Precedent Consistency</h3>
                            <p className="font-body text-[14px] text-[#4B5563] leading-[1.6] mb-[12px]">
                                The case is matched against similar past judgments. Where the government has a consistent losing pattern, appeal is not recommended.
                            </p>
                            <div className="font-body text-[11px] text-[#6B7280]">Source: NLP 2010 §5.3</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 5 — THE HUMAN COST */}
            <section className="py-[64px] md:py-[96px] px-[20px]" style={{ backgroundColor: '#FFFFFF' }}>
                <div className="max-w-[1100px] mx-auto w-full">
                    <div className="text-center font-body text-[11px] uppercase tracking-[0.1em] text-[#6B7280] mb-4">
                        WHY THIS MATTERS
                    </div>
                    <h2 className="text-center font-headline text-[32px] md:text-[44px] text-[#111827] max-w-[680px] mx-auto mb-[16px] leading-tight">
                        Behind every pending case is a person waiting.
                    </h2>
                    <p className="text-center font-body text-[16px] text-[#4B5563] max-w-[540px] mx-auto mb-[56px]">
                        Frivolous government appeals don't just waste money — they consume years of citizens' lives.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-[24px]">
                        <div className="animate-on-scroll delay-1 relative overflow-hidden bg-[#FFFFFF] border border-[#E5E7EB] rounded-[16px] shadow-sm flex flex-col">
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundImage: 'url(https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=600&q=70)',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                opacity: 0.15,
                                zIndex: 0,
                                pointerEvents: 'none'
                            }} />
                            <div style={{ position: 'relative', zIndex: 1, padding: '32px 28px', display: 'flex', flexDirection: 'column', height: '100%' }}>
                                <div className="font-headline text-[64px] text-[#E5E7EB] leading-none mb-4">"</div>
                                <p className="font-body text-[15px] text-[#111827] leading-[1.7] flex-grow">
                                    A land acquisition case can take 15–20 years in Indian courts. Families wait decades for compensation that was their right from day one.
                                </p>
                                <div className="font-body text-[12px] text-[#6B7280] mt-[16px]">
                                    — DAKSH India Access to Justice Survey
                                </div>
                            </div>
                        </div>
                        <div className="animate-on-scroll delay-2 relative overflow-hidden bg-[#FFFFFF] border border-[#E5E7EB] rounded-[16px] shadow-sm flex flex-col">
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundImage: 'url(https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&q=70)',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                opacity: 0.15,
                                zIndex: 0,
                                pointerEvents: 'none'
                            }} />
                            <div style={{ position: 'relative', zIndex: 1, padding: '32px 28px', display: 'flex', flexDirection: 'column', height: '100%' }}>
                                <div className="font-headline text-[64px] text-[#E5E7EB] leading-none mb-4">"</div>
                                <p className="font-body text-[15px] text-[#111827] leading-[1.7] flex-grow">
                                    Government departments file appeals they know they will lose — because no officer is accountable for the cost of litigation. TechForJustice changes that.
                                </p>
                                <div className="font-body text-[12px] text-[#6B7280] mt-[16px]">
                                    — NLP Implementation Review, Law Commission of India
                                </div>
                            </div>
                        </div>
                        <div className="animate-on-scroll delay-3 relative overflow-hidden bg-[#FFFFFF] border border-[#E5E7EB] rounded-[16px] shadow-sm flex flex-col">
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundImage: 'url(https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&q=70)',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                opacity: 0.15,
                                zIndex: 0,
                                pointerEvents: 'none'
                            }} />
                            <div style={{ position: 'relative', zIndex: 1, padding: '32px 28px', display: 'flex', flexDirection: 'column', height: '100%' }}>
                                <div className="font-headline text-[64px] text-[#E5E7EB] leading-none mb-4">"</div>
                                <p className="font-body text-[15px] text-[#111827] leading-[1.7] flex-grow">
                                    ₹2,000 crore spent on government legal fees every year is ₹2,000 crore not spent on schools, hospitals, or roads.
                                </p>
                                <div className="font-body text-[12px] text-[#6B7280] mt-[16px]">
                                    — CAG Report on Government Litigation Expenditure
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 6 — ENTER THE PLATFORM */}
            <section className="py-[64px] md:py-[120px] px-[20px] text-center" style={{ backgroundColor: '#FAF8F3' }}>
                <div className="max-w-[1100px] mx-auto w-full">
                    <h2 className="animate-on-scroll font-headline text-[40px] md:text-[52px] text-[#111827] max-w-[680px] mx-auto leading-tight">
                        Smarter litigation.<br />Less pendency.<br />Better governance.
                    </h2>
                    <p className="animate-on-scroll delay-1 font-body text-[18px] text-[#4B5563] max-w-[480px] mx-auto mt-[24px] mb-[48px] leading-[1.6]">
                        Built on the National Litigation Policy 2010. Rule-based. Transparent. Constitutionally grounded.
                    </p>
                    <button 
                        onClick={() => setCurrentPage('newcase')}
                        className="animate-on-scroll delay-2 bg-[#0B1F3A] text-[#FFFFFF] font-headline text-[18px] font-medium rounded-[8px] px-[48px] py-[18px] hover:opacity-90 transition-opacity"
                    >
                        Enter Platform →
                    </button>
                    <div className="animate-on-scroll delay-3 font-body text-[12px] text-[#6B7280] mt-[20px]">
                        Rule-based · Open methodology
                    </div>
                </div>
            </section>
        </div>
    );
}
