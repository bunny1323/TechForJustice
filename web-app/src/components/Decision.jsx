import React, { useState, useEffect, useRef } from 'react';
import { generateLegalAnalysis, generateADRNotice } from '../engine/ollamaService';
import { jsPDF } from 'jspdf';

export default function Decision({ currentResult, setCurrentPage, setFormData }) {
    if (!currentResult) {
        return <div className="p-8 text-center text-[#6B7280]">No case analysed yet.</div>;
    }

    const {
        verdictTitle, verdictExplanation, verdictColour,
        caseRef, department, category, layers, similarCases, similarCasesSummary
    } = currentResult;

    // ── Analysis state ──────────────────────────────────────────────
    const [aiText, setAiText] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState(null);
    const [aiStarted, setAiStarted] = useState(false);
    const [copied, setCopied] = useState(false);
    const aiSectionRef = useRef(null);

    // ── ADR Notice state ───────────────────────────────────────────────
    const [adrText, setAdrText] = useState('');
    const [adrLoading, setAdrLoading] = useState(false);
    const [adrError, setAdrError] = useState(null);
    const [adrStarted, setAdrStarted] = useState(false);
    const [adrCopied, setAdrCopied] = useState(false);

    // ── Existing helpers ───────────────────────────────────────────────
    const getIconForVerdict = (colour) => {
        if (colour === 'red') return 'cancel';
        if (colour === 'green') return 'check_circle';
        if (colour === 'amber') return 'gavel';
        return 'flag';
    };

    const getLayerIcon = (layer) => {
        if (layer.triggered && layer.passed === false) return <span className="material-symbols-outlined text-[#991B1B] text-[20px]">cancel</span>;
        if (layer.triggered && layer.passed) return <span className="material-symbols-outlined text-[#B45309] text-[20px]">flag</span>;
        return <span className="material-symbols-outlined text-[#166534] text-[20px]">check_circle</span>;
    };

    const handleBack = () => {
        setFormData({});
        setCurrentPage('newcase');
    };

    // ── Generation handler ──────────────────────────────────────────
    async function handleGenerateAnalysis() {
        setAiLoading(true);
        setAiError(null);
        setAiText('');
        setAiStarted(true);

        try {
            await generateLegalAnalysis(
                currentResult,
                (chunk) => {
                    setAiText(prev => prev + chunk);
                }
            );
        } catch (err) {
            setAiError(
                err.message.includes('Failed to fetch')
                    ? 'Could not connect to the local inference engine. Make sure the local inference service is running.'
                    : err.message
            );
        } finally {
            setAiLoading(false);
        }
    }

    // ── Copy handler ───────────────────────────────────────────────────
    function handleCopy() {
        navigator.clipboard.writeText(aiText).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    }

    async function handleGenerateADRNotice() {
        setAdrLoading(true);
        setAdrError(null);
        setAdrText('');
        setAdrStarted(true);

        try {
            await generateADRNotice(
                currentResult,
                (chunk) => {
                    setAdrText(prev => prev + chunk);
                }
            );
        } catch (err) {
            setAdrError(
                err.message.includes('Failed to fetch')
                    ? 'Could not connect to the local inference engine. Make sure the local inference service is running.'
                    : err.message
            );
        } finally {
            setAdrLoading(false);
        }
    }

    // ── Derived state flags ────────────────────────────────────────────
    const isStreaming = aiLoading || (aiStarted && aiText === '' && !aiError);
    const isComplete  = !aiLoading && aiText !== '' && !aiError;

    function handleExportPDF() {
      function sanitize(text) {
        if (!text) return ''
        return String(text).replace(/₹/g, 'Rs.')
      }

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })

      const pageW = 210
      const pageH = 297
      const marginL = 20
      const marginR = 20
      const contentW = pageW - marginL - marginR - 4
      let y = 0

      // ── HELPERS ──────────────────────────────

      function addPage() {
        doc.addPage()
        y = 20
        addPageFooter()
      }

      function checkPageBreak(needed = 10) {
        if (y + needed > pageH - 20) addPage()
      }

      function addPageFooter() {
        const pageCount = doc.getNumberOfPages()
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(8)
        doc.setTextColor(160, 160, 160)
        doc.text(
          `TechForJustice · National Litigation Review System · Page ${pageCount}`,
          pageW / 2,
          pageH - 10,
          { align: 'center' }
        )
        doc.text(
          `OFFICIAL RECORD — NOT FOR PUBLIC DISTRIBUTION`,
          pageW / 2,
          pageH - 6,
          { align: 'center' }
        )
      }

      function addSectionLabel(text) {
        checkPageBreak(16)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(8)
        doc.setTextColor(160, 155, 153)
        doc.text(
          text.toUpperCase(), 
          marginL, 
          y
        )
        y += 6
        doc.setDrawColor(220, 217, 212)
        doc.setLineWidth(0.3)
        doc.line(marginL, y, pageW - marginR, y)
        y += 8
      }

      function addHeading(text, size = 16) {
        checkPageBreak(size * 0.5 + 4)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(size)
        doc.setTextColor(26, 23, 20)
        doc.text(text, marginL, y)
        y += size * 0.5 + 4
      }

      function addBody(text, color = [80, 75, 70]) {
        if (!text) return
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(10)
        doc.setTextColor(...color)
        const lines = doc.splitTextToSize(
          sanitize(text), contentW
        )
        checkPageBreak(lines.length * 5 + 2)
        doc.text(lines, marginL, y)
        y += lines.length * 5.5 + 4
      }

      function addSmallText(
        text, 
        color = [160, 155, 153]
      ) {
        if (!text) return
        doc.setFont('helvetica', 'italic')
        doc.setFontSize(8.5)
        doc.setTextColor(...color)
        const lines = doc.splitTextToSize(
          sanitize(text), contentW
        )
        checkPageBreak(lines.length * 4 + 2)
        doc.text(lines, marginL, y)
        y += lines.length * 4.5 + 3
      }

      // eslint-disable-next-line no-unused-vars
      function addKeyValue(label, value) {
        if (!value) return
        checkPageBreak(7)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(9)
        doc.setTextColor(100, 95, 90)
        doc.text(label + ':', marginL, y)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(26, 23, 20)
        doc.text(
          sanitize(String(value)), 
          marginL + 38, 
          y
        )
        y += 7
      }

      function addVerdictBanner(
        title, 
        explanation, 
        colour
      ) {
        checkPageBreak(32)
        const colors = {
          red: {
            fill: [254, 226, 226],
            border: [240, 149, 149],
            text: [153, 27, 27]
          },
          amber: {
            fill: [254, 243, 199],
            border: [239, 159, 39],
            text: [146, 80, 11]
          },
          green: {
            fill: [234, 243, 222],
            border: [151, 196, 89],
            text: [59, 122, 22]
          },
          blue: {
            fill: [239, 246, 255],
            border: [147, 197, 253],
            text: [30, 58, 138]
          }
        }
        const c = colors[colour] || colors.amber

        doc.setFillColor(...c.fill)
        doc.setDrawColor(...c.border)
        doc.setLineWidth(0.5)
        doc.roundedRect(
          marginL, y, contentW, 30, 3, 3, 'FD'
        )

        doc.setFont('helvetica', 'bold')
        doc.setFontSize(13)
        doc.setTextColor(...c.text)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(13)
        doc.setTextColor(...c.text)
        doc.text(sanitize(title), marginL + 5, y + 10)

        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9)
        const lines = doc.splitTextToSize(
          sanitize(explanation), contentW - 10
        )
        doc.text(lines, marginL + 5, y + 18)
        y += 38
      }

      function addRuleRow(
        label, 
        explanation, 
        source, 
        triggered
      ) {
        checkPageBreak(26)
        if (triggered) {
          doc.setFillColor(255, 250, 240)
          doc.setDrawColor(239, 159, 39)
          doc.setLineWidth(0.8)
          doc.line(
            marginL, y, marginL, y + 18
          )
        }

        doc.setFont('helvetica', 'bold')
        doc.setFontSize(8)
        doc.setTextColor(130, 125, 120)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(8)
        doc.setTextColor(130, 125, 120)
        doc.text(
          sanitize(label).toUpperCase(), 
          marginL + 4, 
          y + 4
        )

        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9.5)
        doc.setTextColor(26, 23, 20)
        const expLines = doc.splitTextToSize(
          sanitize(explanation), contentW - 8
        )
        doc.text(expLines, marginL + 4, y + 9)
        y += expLines.length * 5.5 + 6

        doc.setFont('helvetica', 'italic')
        doc.setFontSize(8)
        doc.setTextColor(160, 155, 153)
        doc.text(sanitize(source), marginL + 4, y)
        y += 9
      }

      function addSimilarCaseRow(c, index) {
        checkPageBreak(14)
        const outcomeText = 
          c.outcome === 'government_won' 
            ? 'GOVT. WON' 
            : c.outcome === 'government_lost' 
            ? 'GOVT. LOST' 
            : 'SETTLED'

        const outcomeColor = 
          c.outcome === 'government_won'
            ? [59, 122, 22]
            : c.outcome === 'government_lost'
            ? [153, 27, 27]
            : [146, 80, 11]

        doc.setFillColor(
          index % 2 === 0 ? 249 : 255,
          index % 2 === 0 ? 247 : 255,
          index % 2 === 0 ? 244 : 255
        )
        doc.rect(marginL, y - 3, contentW, 12, 'F')

        doc.setFont('helvetica', 'bold')
        doc.setFontSize(9)
        doc.setTextColor(...outcomeColor)
        doc.text(outcomeText, marginL + 2, y + 4)

        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9)
        doc.setTextColor(26, 23, 20)
        doc.text(
          `${c.id} · ${c.court} · ${c.year}`,
          marginL + 28,
          y + 4
        )

        doc.setFont('helvetica', 'normal')
        doc.setFontSize(8.5)
        doc.setTextColor(120, 115, 110)
        doc.text(
          `Match: ${c.matchScore}%`,
          pageW - marginR - 20,
          y + 4
        )

        y += 14
      }

      function addFormattedText(text) {
        if (!text) return
        const paragraphs = text
          .split('\n\n')
          .filter(Boolean)
        paragraphs.forEach(para => {
          addBody(para.replace(/\n/g, ' '))
          y += 3
        })
      }

      function addNoticeText(text) {
        if (!text) return
        const lines = text
          .split('\n')
        lines.forEach(line => {
          if (line.trim() === '') {
            y += 4
          } else {
            addBody(sanitize(line))
          }
        })
      }

      // ── PAGE 1 — HEADER ───────────────────────

      y = 20

      // Government header bar
      doc.setFillColor(13, 40, 24)
      doc.rect(0, 0, pageW, 14, 'F')
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(168, 196, 160)
      doc.text(
        'TECHFORJUSTICE · NATIONAL LITIGATION REVIEW SYSTEM',
        pageW / 2,
        9,
        { align: 'center' }
      )

      y = 24

      // Eyebrow
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(163, 158, 153)
      doc.text(
        'OFFICIAL RECORD // DISPOSITION ANALYSIS',
        marginL,
        y
      )
      y += 8

      // Main title
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(22)
      doc.setTextColor(26, 23, 20)
      doc.text('Disposition Recommendation', marginL, y)
      y += 10

      // Divider
      doc.setDrawColor(220, 217, 212)
      doc.setLineWidth(0.4)
      doc.line(marginL, y, pageW - marginR, y)
      y += 8

      // Case metadata
      addKeyValue(
        'Case Reference', 
        currentResult.caseRef
      )
      addKeyValue(
        'Department', 
        currentResult.department
      )
      addKeyValue(
        'Ministry', 
        currentResult.ministry
      )
      addKeyValue(
        'Category', 
        currentResult.category
      )
      addKeyValue(
        'Claim Amount', 
        `Rs. ${currentResult.claimAmount} lakhs`
      )
      addKeyValue(
        'Court Level', 
        currentResult.court
      )
      addKeyValue(
        'Date Generated',
        new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        })
      )

      y += 10

      // ── VERDICT BANNER ────────────────────────

      addSectionLabel('Disposition Verdict')

      addVerdictBanner(
        currentResult.verdictTitle,
        currentResult.verdictExplanation,
        currentResult.verdictColour
      )

      // ── RULE LAYERS ───────────────────────────

      addSectionLabel('Procedural Rules Registry')

      const layers = currentResult.layers
      
      addRuleRow(
        'Layer 1 — Monetary Threshold',
        layers.layer1.explanation,
        layers.layer1.source,
        layers.layer1.triggered
      )

      addRuleRow(
        'Layer 2 — Constitutional Override',
        layers.layer2.explanation,
        layers.layer2.source,
        layers.layer2.triggered
      )

      addRuleRow(
        'Layer 3 — ADR Suitability',
        layers.layer3.explanation,
        layers.layer3.source,
        layers.layer3.triggered
      )

      addRuleRow(
        'Layer 4 — Consistency Check',
        layers.layer4.explanation,
        layers.layer4.source,
        layers.layer4.triggered
      )

      // ── SIMILAR CASES ─────────────────────────

      if (currentResult.similarCases?.length > 0) {
        y += 8
        addSectionLabel('Precedent Comparison')

        addSmallText(
          `Win rate on this legal point: ` +
          `${currentResult.similarCasesSummary.wins} ` +
          `of ${currentResult.similarCasesSummary.total} ` +
          `(${currentResult.similarCasesSummary.winRate}%) · ` +
          `NLP §5.3 threshold: 3 or more losses`
        )
        y += 3

        currentResult.similarCases.forEach(
          (c, i) => addSimilarCaseRow(c, i)
        )
      }

      // ── SYSTEM LEGAL ANALYSIS ─────────────────────

      if (aiText) {
        checkPageBreak(24)
        y += 10
        addSectionLabel(
          'System Legal Analysis — Disposition Memo'
        )
        addSmallText(
          'Generated by the National Litigation Review System · ' +
          'National Litigation Policy framework · ' +
          'Advisory only — not a substitute for ' +
          'independent legal counsel'
        )
        y += 4
        addFormattedText(aiText)
      }

      // ── ADR NOTICE ────────────────────────────

      if (
        currentResult.verdict === 'REFER_ADR' && 
        adrText
      ) {
        checkPageBreak(24)
        y += 10
        addSectionLabel(
          'Pre-Litigation Settlement Notice — Draft'
        )
        addSmallText(
          'Draft under NLP 2010 §6 · ' +
          `${currentResult.layers.layer3.mechanism} · ` +
          'Review and authorise before sending'
        )
        y += 4

        // Notice box border
        const noticeStartY = y
        addNoticeText(adrText)
        doc.setDrawColor(200, 169, 110)
        doc.setLineWidth(0.5)
        doc.rect(
          marginL - 2,
          noticeStartY - 2,
          contentW + 4,
          y - noticeStartY + 4,
          'S'
        )
      }



      // ── SAVE ──────────────────────────────────

      doc.save(
        `TFJ-${currentResult.caseRef}-Disposition.pdf`
      )
    }

    return (
        <main className="flex-grow flex flex-col w-full bg-[#FFFFFF]">
            {/* Dark Emerald Hero Strip */}
            <div className="w-full bg-[#0B1F3A] py-[48px]">
                <div className="max-w-[1200px] mx-auto px-[32px]">
                    <div className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#C9A66B] mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px]">balance</span>
                        OFFICIAL RECORD · DISPOSITION ANALYSIS
                    </div>
                    <h1 style={{
                        fontFamily: "'Fraunces', serif",
                        fontWeight: 500,
                        fontSize: "36px",
                        color: "#FAF8F3",
                        marginTop: "8px"
                    }}>
                        Disposition Recommendation
                    </h1>
                    <div className="text-[14px] text-[#C9A66B] mt-3">
                        {department} · Case #{caseRef}
                    </div>
                </div>
            </div>

            <div className="flex-grow w-full pt-[40px] px-[20px] md:px-[32px] pb-[80px]">
                <div className="max-w-[1000px] mx-auto flex flex-col gap-10">
                    
                    {/* Verdict Banner */}
                    <section className={`bg-white border rounded-[16px] p-8 shadow-sm flex flex-col md:flex-row gap-6 items-start border-l-8 ${verdictColour === 'red' ? 'border-[#991B1B] border-t-[#E5E7EB] border-r-[#E5E7EB] border-b-[#E5E7EB]' : verdictColour === 'green' ? 'border-[#C9A66B] border-t-[#E5E7EB] border-r-[#E5E7EB] border-b-[#E5E7EB]' : verdictColour === 'amber' ? 'border-[#C9A66B] border-t-[#E5E7EB] border-r-[#E5E7EB] border-b-[#E5E7EB]' : 'border-[#1E3A5F] border-t-[#E5E7EB] border-r-[#E5E7EB] border-b-[#E5E7EB]'}`}>
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 ${verdictColour === 'red' ? 'bg-[#FEF2F2] text-[#991B1B]' : verdictColour === 'green' ? 'bg-[#F0FDF4] text-[#C9A66B]' : verdictColour === 'amber' ? 'bg-[#FFFBEB] text-[#B45309]' : 'bg-[#F0FDF4] text-[#1E3A5F]'}`}>
                            <span className="material-symbols-outlined text-[32px]">
                                {getIconForVerdict(verdictColour)}
                            </span>
                        </div>
                        <div className="flex flex-col">
                            <h2 className={`font-['Fraunces'] italic text-[28px] mb-2 ${verdictColour === 'red' ? 'text-[#991B1B]' : verdictColour === 'green' ? 'text-[#C9A66B]' : verdictColour === 'amber' ? 'text-[#B45309]' : 'text-[#1E3A5F]'}`}>
                                {verdictTitle}
                            </h2>
                            <p className="text-[16px] text-[#4B5563] leading-relaxed max-w-2xl">
                                {verdictExplanation}
                            </p>
                        </div>
                    </section>

                    {/* Procedural Rules Registry */}
                    <section className="bg-white border border-[#E5E7EB] rounded-[16px] p-8 shadow-sm">
                        <h3 className="text-[16px] font-semibold text-[#111827] uppercase tracking-wider mb-6 flex items-center gap-2">
                            <span className="material-symbols-outlined text-[#6B7280]">gavel</span>
                            Procedural Rules Registry
                        </h3>
                        <div className="flex flex-col gap-4">
                            {Object.values(layers).map((layer, idx) => (
                                <div key={idx} className={`flex items-start gap-4 p-4 rounded-xl border ${layer.triggered && layer.passed === false ? 'bg-[#FEF2F2] border-[#FCA5A5]' : 'bg-[#F9FAFB] border-[#E5E7EB]'} transition-colors duration-200 hover:shadow-sm`}>
                                    <div className="w-32 flex-shrink-0 pt-0.5">
                                        <span className="text-[13px] font-bold text-[#4B5563] uppercase tracking-wider">{layer.label.split('—')[0].trim()}</span>
                                    </div>
                                    <div className="flex-grow flex flex-col gap-1.5">
                                        <p className={`text-[15px] font-medium ${layer.triggered && layer.passed === false ? 'text-[#991B1B]' : 'text-[#111827]'}`}>{layer.explanation}</p>
                                        <p className="text-[12px] text-[#6B7280] uppercase tracking-wider">REF: {layer.source}</p>
                                    </div>
                                    <div className="flex-shrink-0">
                                        {getLayerIcon(layer)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Precedent Comparison */}
                    <section className="bg-white border border-[#E5E7EB] rounded-[16px] p-8 shadow-sm">
                        <h3 className="text-[16px] font-semibold text-[#111827] uppercase tracking-wider mb-6 flex items-center gap-2">
                            <span className="material-symbols-outlined text-[#6B7280]">library_books</span>
                            Precedent Comparison
                        </h3>
                        <div className="flex flex-col border border-[#E5E7EB] rounded-xl overflow-hidden">
                            <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-[#F9FAFB] border-b border-[#E5E7EB] text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">
                                <div className="col-span-3">Disposition</div>
                                <div className="col-span-6">Case Identifier &amp; Forum</div>
                                <div className="col-span-3 text-right">Confidence Matrix</div>
                            </div>
                            {similarCases.length === 0 ? (
                                <div className="p-8 text-center text-[#6B7280] italic">No similar cases found in the database.</div>
                            ) : (
                                similarCases.map((c, i) => (
                                    <div key={i} className={`grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-4 items-center transition-colors duration-150 hover:bg-[#F9FAFB] ${i !== similarCases.length - 1 ? 'border-b border-[#E5E7EB]' : ''}`}>
                                        <div className="col-span-1 md:col-span-3">
                                            <span className="inline-block bg-white border border-[#E5E7EB] text-[#4B5563] text-[11px] font-bold px-2.5 py-1 uppercase tracking-wider rounded-md shadow-sm">
                                                {c.outcome.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <div className="col-span-1 md:col-span-6 flex flex-col gap-1">
                                            <p className="text-[14px] font-semibold text-[#111827]">{c.category} - {c.id}</p>
                                            <p className="text-[12px] text-[#6B7280]">{c.year} · {c.court} · {c.jurisdiction}</p>
                                        </div>
                                        <div className="col-span-1 md:col-span-3 flex items-center justify-end gap-3">
                                            <span className="text-[13px] font-semibold text-[#111827]">{c.matchScore}%</span>
                                            <div className="w-16 h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                                                <div className="h-full bg-[#1E3A5F]" style={{width: `${c.matchScore}%`}}></div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="mt-6 bg-[#F9FAFB] rounded-xl p-4 flex items-center justify-center border border-[#E5E7EB]">
                            <p className="text-[14px] font-medium text-[#4B5563]">
                                Win rate on this legal point: <span className="font-semibold text-[#111827]">{similarCasesSummary.wins} of {similarCasesSummary.total} ({similarCasesSummary.winRate}%)</span>
                            </p>
                        </div>
                    </section>

                    {/* ── System Legal Analysis Card ─────────────────────────────────── */}
                    <section
                        ref={aiSectionRef}
                        style={{
                            background: '#FFFFFF',
                            border: '1px solid #E5E7EB',
                            borderRadius: '10px',
                            padding: '24px 28px',
                            marginBottom: '1rem'
                        }}
                    >
                        {/* Card header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            {/* Left */}
                            <div>
                                <div style={{
                                    fontFamily: "'Instrument Sans', sans-serif",
                                    fontSize: '10px',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.08em',
                                    color: '#6B7280',
                                    marginBottom: '4px'
                                }}>
                                    SYSTEM LEGAL ANALYSIS
                                </div>
                                <div style={{
                                    fontFamily: "'Instrument Sans', sans-serif",
                                    fontSize: '15px',
                                    fontWeight: 500,
                                    color: '#111827',
                                    marginBottom: '4px'
                                }}>
                                    Disposition Memo
                                </div>
                                <div style={{
                                    fontFamily: "'Instrument Sans', sans-serif",
                                    fontSize: '13px',
                                    color: '#4B5563'
                                }}>
                                    Generated by the National Litigation Review System · National Litigation Policy framework
                                </div>
                            </div>

                            {/* Right — trigger button, shown only before started */}
                            {!aiStarted && (
                                <button
                                    onClick={handleGenerateAnalysis}
                                    style={{
                                        background: '#1E3A5F',
                                        color: '#FFFFFF',
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        borderRadius: '6px',
                                        padding: '10px 20px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        flexShrink: 0
                                    }}
                                >
                                    Generate Legal Analysis →
                                </button>
                            )}
                        </div>

                        {/* Divider */}
                        <div style={{ height: '1px', background: '#E8E3DE', margin: '16px 0' }} />

                        {/* ── Content area ── */}

                        {/* STATE A — not started */}
                        {!aiStarted && (
                            <div style={{
                                background: '#FAF8F3',
                                border: '1px dashed #E5E7EB',
                                borderRadius: '8px',
                                padding: '32px',
                                textAlign: 'center'
                            }}>
                                <span
                                    className="material-symbols-outlined"
                                    style={{ fontSize: '24px', color: '#6B7280' }}
                                >
                                    description
                                </span>
                                <div style={{
                                    fontFamily: "'Instrument Sans', sans-serif",
                                    fontSize: '14px',
                                    color: '#6B7280',
                                    marginTop: '12px'
                                }}>
                                    Click Generate Legal Analysis to produce an automated legal memo for this disposition decision.
                                </div>
                                <div style={{
                                    fontFamily: "'Instrument Sans', sans-serif",
                                    fontSize: '12px',
                                    color: '#C4BFB9',
                                    marginTop: '8px'
                                }}>
                                    Powered by the National Litigation Review System. Your data never leaves your machine.
                                </div>
                            </div>
                        )}

                        {/* STATE E — error */}
                        {aiStarted && aiError && (
                            <div style={{
                                background: '#FEE2E2',
                                border: '1px solid #F09595',
                                borderRadius: '8px',
                                padding: '16px 20px'
                            }}>
                                <div style={{
                                    fontFamily: "'Instrument Sans', sans-serif",
                                    fontSize: '13px',
                                    color: '#991B1B',
                                    marginBottom: '12px'
                                }}>
                                    {aiError}
                                </div>
                                <button
                                    onClick={handleGenerateAnalysis}
                                    style={{
                                        border: '1px solid #F09595',
                                        background: '#FFFFFF',
                                        color: '#991B1B',
                                        borderRadius: '6px',
                                        padding: '8px 14px',
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        fontSize: '12px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {/* STATE B — loading dots (before any text arrives) */}
                        {aiStarted && !aiError && isStreaming && aiText === '' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '16px' }}>
                                <span className="dot-1" style={{
                                    display: 'inline-block',
                                    width: '6px', height: '6px',
                                    borderRadius: '50%',
                                    background: '#6B7280',
                                    margin: '0 3px'
                                }} />
                                <span className="dot-2" style={{
                                    display: 'inline-block',
                                    width: '6px', height: '6px',
                                    borderRadius: '50%',
                                    background: '#6B7280',
                                    margin: '0 3px'
                                }} />
                                <span className="dot-3" style={{
                                    display: 'inline-block',
                                    width: '6px', height: '6px',
                                    borderRadius: '50%',
                                    background: '#6B7280',
                                    margin: '0 3px'
                                }} />
                            </div>
                        )}

                        {/* STATE C + D — streaming text and complete */}
                        {aiStarted && !aiError && aiText !== '' && (
                            <div>
                                {/* Loading dots above text while still streaming */}
                                {aiLoading && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '16px' }}>
                                        <span className="dot-1" style={{
                                            display: 'inline-block',
                                            width: '6px', height: '6px',
                                            borderRadius: '50%',
                                            background: '#6B7280',
                                            margin: '0 3px'
                                        }} />
                                        <span className="dot-2" style={{
                                            display: 'inline-block',
                                            width: '6px', height: '6px',
                                            borderRadius: '50%',
                                            background: '#6B7280',
                                            margin: '0 3px'
                                        }} />
                                        <span className="dot-3" style={{
                                            display: 'inline-block',
                                            width: '6px', height: '6px',
                                            borderRadius: '50%',
                                            background: '#6B7280',
                                            margin: '0 3px'
                                        }} />
                                    </div>
                                )}

                                {/* Paragraphs */}
                                {aiText.split('\n\n').filter(Boolean).map((para, i, arr) => (
                                    <p
                                        key={i}
                                        style={{
                                            fontFamily: "'Instrument Sans', sans-serif",
                                            fontSize: '14px',
                                            color: '#111827',
                                            lineHeight: '1.8',
                                            marginBottom: i < arr.length - 1 ? '16px' : (aiLoading ? '0' : '16px')
                                        }}
                                    >
                                        {para}
                                        {/* Blinking cursor appended to last paragraph while streaming */}
                                        {aiLoading && i === arr.length - 1 && (
                                            <span style={{
                                                display: 'inline-block',
                                                width: '2px',
                                                height: '14px',
                                                background: '#1E3A5F',
                                                marginLeft: '2px',
                                                animation: 'cursorBlink 0.8s ease infinite',
                                                verticalAlign: 'middle'
                                            }} />
                                        )}
                                    </p>
                                ))}

                                {/* STATE D — completion footer */}
                                {isComplete && (
                                    <div style={{
                                        borderTop: '1px solid #E8E3DE',
                                        paddingTop: '12px',
                                        marginTop: '8px',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <span style={{
                                            fontFamily: "'Instrument Sans', sans-serif",
                                            fontSize: '12px',
                                            color: '#6B7280'
                                        }}>
                                            Analysis complete · Generated by the National Litigation Review System · {aiText.split(' ').length} words
                                        </span>
                                        <button
                                            onClick={handleCopy}
                                            style={{
                                                border: '1px solid #E5E7EB',
                                                background: '#FFFFFF',
                                                borderRadius: '6px',
                                                padding: '6px 12px',
                                                fontFamily: "'Instrument Sans', sans-serif",
                                                fontSize: '12px',
                                                color: '#4B5563',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {copied ? 'Copied ✓' : 'Copy memo'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </section>

                    {/* ── ADR Notice Card ────────────────────────────────────────── */}
                    {currentResult.verdict === "REFER_ADR" && (
                        <section
                            style={{
                                background: '#FFFFFF',
                                border: '1px solid #E5E7EB',
                                borderLeft: '3px solid #C9A66B',
                                borderRadius: '10px',
                                padding: '24px 28px',
                                marginBottom: '1rem'
                            }}
                        >
                            {/* Card header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                {/* Left side */}
                                <div>
                                    <div style={{
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        fontSize: '10px',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.08em',
                                        color: '#6B7280',
                                        marginBottom: '4px'
                                    }}>
                                        ADR SETTLEMENT NOTICE
                                    </div>
                                    <div style={{
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        fontSize: '15px',
                                        fontWeight: 500,
                                        color: '#111827',
                                        marginBottom: '4px'
                                    }}>
                                        Pre-Litigation Settlement Notice
                                    </div>
                                    <div style={{
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        fontSize: '13px',
                                        color: '#4B5563'
                                    }}>
                                        Draft under NLP 2010 §6 · {currentResult.layers.layer3.mechanism}
                                    </div>
                                </div>

                                {/* Right side — trigger button */}
                                {!adrStarted && (
                                    <button
                                        onClick={handleGenerateADRNotice}
                                        style={{
                                            background: '#C9A66B',
                                            color: '#0B1F3A',
                                            fontFamily: "'Instrument Sans', sans-serif",
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            borderRadius: '6px',
                                            padding: '10px 20px',
                                            border: 'none',
                                            cursor: 'pointer',
                                            flexShrink: 0
                                        }}
                                    >
                                        Draft Notice →
                                    </button>
                                )}
                            </div>

                            {/* Divider */}
                            <div style={{ height: '1px', background: '#E8E3DE', margin: '16px 0' }} />

                            {/* CONTENT AREA */}

                            {/* STATE A — Not started */}
                            {!adrStarted && (
                                <div style={{
                                    background: '#FAF8F3',
                                    border: '1px dashed #E5E7EB',
                                    borderRadius: '8px',
                                    padding: '32px',
                                    textAlign: 'center'
                                }}>
                                    <span
                                        className="material-symbols-outlined"
                                        style={{ fontSize: '24px', color: '#6B7280' }}
                                    >
                                        description
                                    </span>
                                    <div style={{
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        fontSize: '14px',
                                        color: '#6B7280',
                                        marginTop: '12px'
                                    }}>
                                        Click Draft Notice to generate a formal pre-litigation settlement notice addressed to the opposing party.
                                    </div>
                                    <div style={{
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        fontSize: '12px',
                                        color: '#C4BFB9',
                                        marginTop: '8px'
                                    }}>
                                        Ready to send after officer review. Powered by the National Litigation Review System locally.
                                    </div>
                                </div>
                            )}

                            {/* STATE E — Error */}
                            {adrStarted && adrError && (
                                <div style={{
                                    background: '#FEE2E2',
                                    border: '1px solid #F09595',
                                    borderRadius: '8px',
                                    padding: '16px 20px'
                                }}>
                                    <div style={{
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        fontSize: '13px',
                                        color: '#991B1B',
                                        marginBottom: '12px'
                                    }}>
                                        {adrError}
                                    </div>
                                    <button
                                        onClick={handleGenerateADRNotice}
                                        style={{
                                            border: '1px solid #F09595',
                                            background: '#FFFFFF',
                                            color: '#991B1B',
                                            borderRadius: '6px',
                                            padding: '8px 14px',
                                            fontFamily: "'Instrument Sans', sans-serif",
                                            fontSize: '12px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Retry
                                    </button>
                                </div>
                            )}

                            {/* STATE B — Loading or streaming */}
                            {adrStarted && !adrError && (adrLoading || adrText === '') && adrText === '' && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '16px' }}>
                                    <span className="dot-1" style={{
                                        display: 'inline-block',
                                        width: '6px', height: '6px',
                                        borderRadius: '50%',
                                        background: '#6B7280',
                                        margin: '0 3px'
                                    }} />
                                    <span className="dot-2" style={{
                                        display: 'inline-block',
                                        width: '6px', height: '6px',
                                        borderRadius: '50%',
                                        background: '#6B7280',
                                        margin: '0 3px'
                                    }} />
                                    <span className="dot-3" style={{
                                        display: 'inline-block',
                                        width: '6px', height: '6px',
                                        borderRadius: '50%',
                                        background: '#6B7280',
                                        margin: '0 3px'
                                    }} />
                                </div>
                            )}

                            {/* STATE C + D — streaming text and complete */}
                            {adrStarted && !adrError && adrText !== '' && (
                                <div>
                                    {/* Loading dots above text while still streaming */}
                                    {adrLoading && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '16px' }}>
                                            <span className="dot-1" style={{
                                                display: 'inline-block',
                                                width: '6px', height: '6px',
                                                borderRadius: '50%',
                                                background: '#6B7280',
                                                margin: '0 3px'
                                            }} />
                                            <span className="dot-2" style={{
                                                display: 'inline-block',
                                                width: '6px', height: '6px',
                                                borderRadius: '50%',
                                                background: '#6B7280',
                                                margin: '0 3px'
                                            }} />
                                            <span className="dot-3" style={{
                                                display: 'inline-block',
                                                width: '6px', height: '6px',
                                                borderRadius: '50%',
                                                background: '#6B7280',
                                                margin: '0 3px'
                                            }} />
                                        </div>
                                    )}

                                    {/* Notice content lines */}
                                    {adrText.split('\n').map((line, i) => (
                                        <p
                                            key={i}
                                            style={{
                                                fontFamily: "'Instrument Sans', sans-serif",
                                                fontSize: '14px',
                                                color: '#111827',
                                                lineHeight: '1.9',
                                                marginBottom: line === '' ? '12px' : '2px',
                                                minHeight: line === '' ? '12px' : 'auto'
                                            }}
                                        >
                                            {line}
                                            {/* Blinking cursor appended to last line while streaming */}
                                            {adrLoading && i === adrText.split('\n').length - 1 && (
                                                <span style={{
                                                    display: 'inline-block',
                                                    width: '2px',
                                                    height: '14px',
                                                    background: '#C9A66B',
                                                    marginLeft: '2px',
                                                    animation: 'cursorBlink 0.8s ease infinite',
                                                    verticalAlign: 'middle'
                                                }} />
                                            )}
                                        </p>
                                    ))}

                                    {/* STATE D — completion footer */}
                                    {!adrLoading && (
                                        <div style={{
                                            borderTop: '1px solid #E8E3DE',
                                            paddingTop: '12px',
                                            marginTop: '16px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center'
                                        }}>
                                            <span style={{
                                                fontFamily: "'Instrument Sans', sans-serif",
                                                fontSize: '12px',
                                                color: '#6B7280'
                                            }}>
                                                Draft complete · Review before sending · Generated by the National Litigation Review System
                                            </span>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(adrText).then(() => {
                                                            setAdrCopied(true);
                                                            setTimeout(() => setAdrCopied(false), 2000);
                                                        });
                                                    }}
                                                    style={{
                                                        border: '1px solid #E5E7EB',
                                                        background: 'white',
                                                        borderRadius: '6px',
                                                        padding: '6px 14px',
                                                        fontFamily: "'Instrument Sans', sans-serif",
                                                        fontSize: '12px',
                                                        color: '#4B5563',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    {adrCopied ? "Copied ✓" : "Copy notice"}
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setAdrText('');
                                                        setAdrStarted(false);
                                                        setAdrError(null);
                                                        setAdrCopied(false);
                                                    }}
                                                    style={{
                                                        border: '1px solid #E5E7EB',
                                                        background: 'white',
                                                        borderRadius: '6px',
                                                        padding: '6px 14px',
                                                        fontFamily: "'Instrument Sans', sans-serif",
                                                        fontSize: '12px',
                                                        color: '#4B5563',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    Regenerate
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </section>
                    )}

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 mt-4">
                        <button onClick={handleBack} className="w-full sm:w-auto text-[#4B5563] bg-white border border-[#E5E7EB] px-6 py-3 text-[14px] font-semibold rounded-xl hover:bg-[#F9FAFB] transition-colors shadow-sm flex items-center justify-center gap-2">
                            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                            Back to Intake
                        </button>
                        <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-4">
                            <button onClick={handleExportPDF} className="w-full sm:w-auto text-[#1E3A5F] bg-white border border-[#E5E7EB] px-6 py-3 text-[14px] font-semibold rounded-xl hover:bg-[#F9FAFB] hover:border-[#1E3A5F] transition-colors shadow-sm flex items-center justify-center gap-2">
                                <span className="material-symbols-outlined text-[18px]">download</span>
                                Export Dossier
                            </button>
                            <button onClick={() => setCurrentPage('caselog')} className="w-full sm:w-auto text-white bg-[#1E3A5F] px-6 py-3 text-[14px] font-semibold rounded-xl hover:bg-[#0B1F3A] transition-colors shadow-sm flex items-center justify-center gap-2">
                                Go to Case Log
                                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                            </button>
                        </div>
                    </div>
                    
                </div>
            </div>
        </main>
    );
}
