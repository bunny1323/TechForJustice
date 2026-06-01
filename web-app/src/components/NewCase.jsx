import React, { useEffect, useState } from 'react';
import { analyseCase } from '../engine/ruleEngine';
import { supabase } from '../db/supabaseclient';
import { useAuth } from '../context/AuthContext';

const MINISTRY_DEPARTMENTS = {
  "Ministry of Finance": [
    "Income Tax Department",
    "Customs Department",
    "Central Excise",
    "GST Council",
    "SEBI",
    "RBI"
  ],
  "Ministry of Law and Justice": [
    "Department of Legal Affairs",
    "Legislative Department",
    "Department of Justice"
  ],
  "Ministry of Railways": [
    "Railway Board",
    "Zonal Railways",
    "IRCTC",
    "RVNL"
  ],
  "Ministry of Defence": [
    "Army HQ",
    "Navy HQ",
    "Air HQ",
    "DRDO",
    "Ordnance Factory Board"
  ],
  "Ministry of Home Affairs": [
    "Central Armed Police Forces",
    "IB",
    "NIA",
    "BPR&D"
  ],
  "Ministry of Environment": [
    "Forest Survey of India",
    "CPCB",
    "Wildlife Crime Control Bureau"
  ],
  "Ministry of Road Transport": [
    "NHAI",
    "NHIDCL",
    "NIC Road Transport"
  ]
};

export default function NewCase({ formData, setFormData, setCurrentResult, setSessionCases, setCurrentPage, profile }) {
    const { user } = useAuth();
    const [uploadedFile, setUploadedFile] = useState(null);
    const [judgmentFilePath, setJudgmentFilePath] = useState(null);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [showAddProvision, setShowAddProvision] = useState(false);
    const [newProvision, setNewProvision] = useState('');
    const [errors, setErrors] = useState({});

    useEffect(() => {
        setFormData(prev => {
            const next = { ...prev };
            if (!next.involvesConstitutionalQuestion) next.involvesConstitutionalQuestion = 'no';
            if (!next.limitationExpired) next.limitationExpired = 'no';
            if (!next.adrWillingness) next.adrWillingness = 'yes';
            return next;
        });
    }, [setFormData]);

    const wordCount = formData.caseSummary
        ?.trim()
        .split(/\s+/)
        .filter(Boolean)
        .length || 0;

    const handleChange = (e) => {
        const { id, value, type, checked, name } = e.target;
        const fieldKey = type === 'radio' ? name : id;

        if (id === 'ministry') {
            setFormData(prev => ({ ...prev, ministry: value, department: '' }));
            if (errors.ministry || errors.department) {
                setErrors(prev => {
                    const updated = { ...prev };
                    delete updated.ministry;
                    delete updated.department;
                    return updated;
                });
            }
            return;
        }
        
        if (type === 'checkbox') {
            setFormData(prev => ({ ...prev, [id]: checked ? 'yes' : 'no' }));
        } else if (type === 'radio') {
            setFormData(prev => ({ ...prev, [name]: id }));
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }

        if (errors[fieldKey]) {
            setErrors(prev => {
                const updated = { ...prev };
                delete updated[fieldKey];
                return updated;
            });
        }
    };

    const handlePillChange = (id, value) => {
        setFormData(prev => ({ ...prev, [id]: value }));
        
        if (errors[id]) {
            setErrors(prev => {
                const updated = { ...prev };
                delete updated[id];
                return updated;
            });
        }
    };

    async function handleFileUpload(file) {
        if (!file || file.type !== 'application/pdf') {
            return;
        }

        setUploadedFile(file);
        setUploadingFile(true);

        try {
            const filePath = `${user.id}/${Date.now()}-${file.name}`;

            const { data, error } = await supabase
                .storage
                .from('judgment-documents')
                .upload(filePath, file, {
                    cacheControl: '3600',
                    upsert: false
                });

            if (error) {
                console.error('File upload error:', error);
            } else {
                setJudgmentFilePath(data.path);
                setFormData(prev => ({
                    ...prev,
                    judgmentFilePath: data.path
                }));
            }
        } catch (err) {
            console.error('Upload failed:', err);
        } finally {
            setUploadingFile(false);
            setFormData(prev => ({
                ...prev,
                legalProvisions: [],
                judgmentCourt: '',
                judgmentYear: new Date().getFullYear(),
                judgmentAppellant: '',
                judgmentRespondent: '',
                judgmentCaseNumber: ''
            }));
        }
    }

    async function removeFile(e) {
        e.stopPropagation();

        if (judgmentFilePath) {
            await supabase
                .storage
                .from('judgment-documents')
                .remove([judgmentFilePath]);
            setJudgmentFilePath(null);
        }

        setUploadedFile(null);
        setFormData(prev => ({
            ...prev,
            judgmentFilePath: null,
            caseSummary: '',
            legalProvisions: [],
            judgmentCourt: '',
            judgmentYear: new Date().getFullYear(),
            judgmentAppellant: '',
            judgmentRespondent: '',
            judgmentCaseNumber: ''
        }));
    }

    const handleRemoveProvision = (indexToRemove) => {
        setFormData(prev => ({
            ...prev,
            legalProvisions: (prev.legalProvisions || []).filter((_, i) => i !== indexToRemove)
        }));
    };

    const handleAddProvision = (e) => {
        if (e.type === 'blur' || e.key === 'Enter') {
            e.preventDefault();
            const trimmed = newProvision.trim();
            if (trimmed) {
                setFormData(prev => ({
                    ...prev,
                    legalProvisions: [...(prev.legalProvisions || []), trimmed]
                }));
            }
            setNewProvision('');
            setShowAddProvision(false);
        }
    };

    function validateForm() {
        const newErrors = {};

        if (!formData.ministry || formData.ministry === "") newErrors.ministry = "Please select a ministry";
        if (formData.ministry && (!formData.department || formData.department === "")) newErrors.department = "Please select a department";
        if (!formData.category || formData.category === "") newErrors.category = "Please select a category";
        if (!formData.claimAmount || parseFloat(formData.claimAmount) <= 0) newErrors.claimAmount = "Enter a valid amount";
        if (!formData.court || formData.court === "") newErrors.court = "Please select a court";
        if (!formData.opposingPartyType || formData.opposingPartyType === "") newErrors.opposingPartyType = "Please select an opposing party";

        if (!uploadedFile && !judgmentFilePath && wordCount < 100) {
            newErrors.caseSummary = 'Please provide a minimum 100-word case summary when no judgment copy is uploaded.';
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            const firstErrorKey = Object.keys(newErrors)[0];
            const firstErrorEl = document.getElementById(firstErrorKey);
            if (firstErrorEl) {
                firstErrorEl.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        }
        return Object.keys(newErrors).length === 0;
    }

    async function saveCase(result) {
        const caseData = {
            case_ref: result.caseRef,
            submitted_by: user.id,
            department: result.department,
            ministry: result.ministry,
            category: result.category,
            claim_amount: parseFloat(result.claimAmount),
            court: result.court,
            opposing_party_type: formData.opposingPartyType,
            involves_constitutional_question: formData.involvesConstitutionalQuestion,
            limitation_expired: formData.limitationExpired,
            adr_willingness: formData.adrWillingness,
            legal_provisions: formData.legalProvisions || [],
            judgment_court: formData.judgmentCourt || null,
            judgment_year: formData.judgmentYear ? parseInt(formData.judgmentYear) : null,
            judgment_appellant: formData.judgmentAppellant || null,
            judgment_respondent: formData.judgmentRespondent || null,
            judgment_case_number: formData.judgmentCaseNumber || null,
            verdict: result.verdict,
            verdict_title: result.verdictTitle,
            verdict_explanation: result.verdictExplanation,
            verdict_colour: result.verdictColour,
            layers: result.layers,
            similar_cases: result.similarCases || [],
            similar_cases_summary: result.similarCasesSummary || null,
            escalation_status: result.verdict === 'ESCALATE' ? 'pending' : null,
            judgment_file_path: formData.judgmentFilePath || null,
            case_summary: formData.caseSummary || null
        };

        const { data, error } = await supabase
            .from('cases')
            .insert(caseData)
            .select()
            .single();

        if (error) {
            console.error('Error saving case:', error);
        }

        return data;
    }

    const handleAnalyse = async () => {
        const isValid = validateForm();
        if (!isValid) return;

        const inputs = {
            department: formData.department || '',
            ministry: formData.ministry || '',
            category: formData.category || '',
            claimAmount: parseFloat(formData.claimAmount) || 0,
            court: formData.court || '',
            opposingPartyType: formData.opposingPartyType || '',
            involvesConstitutionalQuestion: formData.involvesConstitutionalQuestion || 'no',
            limitationExpired: formData.limitationExpired || 'no',
            adrWillingness: formData.adrWillingness || 'unknown',
            legalProvisions: Array.isArray(formData.legalProvisions) ? formData.legalProvisions : [],
            judgmentCourt: formData.judgmentCourt || '',
            judgmentYear: formData.judgmentYear !== undefined ? formData.judgmentYear : '2023'
        };

        const result = analyseCase(inputs);

        // Save to Supabase and attach DB id
        const savedData = await saveCase(result);
        if (savedData?.id) {
            result.dbId = savedData.id;
        }

        setCurrentResult(result);
        setSessionCases(prev => [result, ...prev]);
        setCurrentPage('decision');
    };

    const renderSegmentedControl = (id, options) => {
        const selected = formData[id];
        return (
            <div className="flex bg-[#FAF8F3] p-1 rounded-lg w-max mt-2 border border-[#E5E7EB]" id={id}>
                {options.map(opt => {
                    const isSelected = selected === opt.value;
                    return (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => handlePillChange(id, opt.value)}
                            className={`px-6 py-2 rounded-md text-[13px] font-semibold transition-all duration-200 ${
                                isSelected 
                                ? 'bg-[#1E3A5F] text-white shadow-sm' 
                                : 'text-[#6B7280] hover:text-[#111827]'
                            }`}
                        >
                            {opt.label}
                        </button>
                    );
                })}
            </div>
        );
    };



    return (
        <main className="flex-grow flex flex-col w-full bg-[#FFFFFF]">
            {/* Dark Emerald Hero Strip */}
            <div className="w-full bg-[#0B1F3A] py-[48px]">
                <div className="max-w-[1200px] mx-auto px-[32px]">
                    <div className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#C9A66B] mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px]">folder_open</span>
                        NEW CASE INTAKE
                    </div>
                    <h1 className="text-[40px] font-semibold text-white tracking-tight leading-tight">
                        Litigation Intake Dossier
                    </h1>
                    <div className="text-[14px] text-[#C9A66B] mt-3">
                        Record Reference: LIT-{new Date().getFullYear()}-{Math.floor(Math.random() * 1000)}A · {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                </div>
            </div>
            
            <div className="flex-grow w-full pt-[40px] px-[20px] md:px-[32px] pb-[80px]">
                {/* Progress Stepper */}
                <div className="max-w-[1200px] mx-auto mb-10 hidden md:flex items-center text-[13px] font-medium text-[#6B7280]">
                    <div className="flex items-center text-[#1E3A5F]">
                        <span className="w-6 h-6 rounded-full bg-[#1E3A5F] text-white flex items-center justify-center mr-2 text-[11px]">1</span>
                        Department
                    </div>
                    <div className="h-[2px] w-[60px] mx-4 bg-[#1E3A5F]"></div>
                    <div className="flex items-center text-[#1E3A5F]">
                        <span className="w-6 h-6 rounded-full bg-[#1E3A5F] text-white flex items-center justify-center mr-2 text-[11px]">2</span>
                        Classification
                    </div>
                    <div className="h-[2px] w-[60px] mx-4 bg-[#1E3A5F]"></div>
                    <div className="flex items-center text-[#1E3A5F]">
                        <span className="w-6 h-6 rounded-full border-2 border-[#1E3A5F] text-[#1E3A5F] flex items-center justify-center mr-2 text-[11px]">3</span>
                        Documents
                    </div>
                    <div className="h-[2px] w-[60px] mx-4 bg-[#E5E7EB]"></div>
                    <div className="flex items-center">
                        <span className="w-6 h-6 rounded-full border-2 border-[#E5E7EB] flex items-center justify-center mr-2 text-[11px]">4</span>
                        Review
                    </div>
                    <div className="h-[2px] w-[60px] mx-4 bg-[#E5E7EB]"></div>
                    <div className="flex items-center">
                        <span className="w-6 h-6 rounded-full border-2 border-[#E5E7EB] flex items-center justify-center mr-2 text-[11px]">5</span>
                        Submit
                    </div>
                </div>

                <div className="flex flex-col gap-8 max-w-[860px] mx-auto w-full items-start">
                    
                    {/* Form Area */}
                    <article className="flex-grow flex flex-col gap-8 w-full">
                        
                        {/* 1. Department Information */}
                        <section className="tactile-panel p-8">
                            <div className="flex items-center gap-3 mb-6 border-b border-[#E5E7EB] pb-4">
                                <span className="material-symbols-outlined text-[#1E3A5F] text-[28px]">account_balance</span>
                                <h2 className="text-[24px] font-semibold text-[#111827]">Department Information</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex flex-col">
                                    <label className="text-[14px] font-medium text-[#111827] mb-2" htmlFor="ministry">Ministry</label>
                                    <select className="w-full" id="ministry" value={formData.ministry || ''} onChange={handleChange}>
                                        <option value="">Select ministry</option>
                                        <option value="Ministry of Finance">Ministry of Finance</option>
                                        <option value="Ministry of Law and Justice">Ministry of Law and Justice</option>
                                        <option value="Ministry of Railways">Ministry of Railways</option>
                                        <option value="Ministry of Defence">Ministry of Defence</option>
                                        <option value="Ministry of Home Affairs">Ministry of Home Affairs</option>
                                        <option value="Ministry of Environment">Ministry of Environment</option>
                                        <option value="Ministry of Road Transport">Ministry of Road Transport</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    {errors.ministry && <div className="text-[13px] text-[#B45309] mt-2">{errors.ministry}</div>}
                                </div>
                                <div className="flex flex-col">
                                    <label className="text-[14px] font-medium text-[#111827] mb-2" htmlFor="department">Department Name</label>
                                    <select 
                                        className="w-full" 
                                        id="department" 
                                        value={formData.department || ''} 
                                        onChange={handleChange}
                                        disabled={!formData.ministry}
                                        style={!formData.ministry ? { opacity: 0.6, cursor: 'not-allowed', backgroundColor: '#F9FAFB' } : {}}
                                    >
                                        {!formData.ministry ? (
                                            <option value="">Select ministry first</option>
                                        ) : (
                                            <>
                                                <option value="">Select department</option>
                                                {MINISTRY_DEPARTMENTS[formData.ministry]?.map(dept => (
                                                    <option key={dept} value={dept}>{dept}</option>
                                                ))}
                                            </>
                                        )}
                                    </select>
                                    {errors.department && <div className="text-[13px] text-[#B45309] mt-2">{errors.department}</div>}
                                </div>
                            </div>
                        </section>

                        {/* 2. Case Classification */}
                        <section className="tactile-panel p-8">
                            <div className="flex items-center gap-3 mb-6 border-b border-[#E5E7EB] pb-4">
                                <span className="material-symbols-outlined text-[#1E3A5F] text-[28px]">folder_special</span>
                                <h2 className="text-[24px] font-semibold text-[#111827]">Case Classification</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                <div className="flex flex-col">
                                    <label className="flex items-center gap-2 text-[14px] font-medium text-[#111827] mb-2" htmlFor="category">
                                        <span className="material-symbols-outlined text-[18px] text-[#6B7280]">category</span>
                                        Case Category
                                    </label>
                                    <select className="w-full" id="category" value={formData.category || ''} onChange={handleChange}>
                                        <option value="">Select category</option>
                                        <option value="Income Tax">Income Tax</option>
                                        <option value="Customs and Excise">Customs and Excise</option>
                                        <option value="Service and Employment">Service and Employment</option>
                                        <option value="Land Acquisition">Land Acquisition</option>
                                        <option value="Contractual Payment">Contractual Payment</option>
                                        <option value="General Civil">General Civil</option>
                                    </select>
                                    {errors.category && <div className="text-[13px] text-[#B45309] mt-2">{errors.category}</div>}
                                </div>
                                <div className="flex flex-col">
                                    <label className="flex items-center gap-2 text-[14px] font-medium text-[#111827] mb-2" htmlFor="claimAmount">
                                        <span className="material-symbols-outlined text-[18px] text-[#6B7280]">payments</span>
                                        Claim Amount (Lakhs)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280] font-medium" style={{ pointerEvents: 'none' }}>₹</span>
                                        <input className="w-full pl-8" id="claimAmount" placeholder="0.00" type="number" min="0" onKeyDown={(e) => { if (e.key === '-') e.preventDefault(); }} value={formData.claimAmount || ''} onChange={handleChange} />
                                    </div>
                                    <div className="text-[13px] text-[#6B7280] mt-2">Monetary threshold limits apply</div>
                                    {errors.claimAmount && <div className="text-[13px] text-[#B45309] mt-2">{errors.claimAmount}</div>}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="flex flex-col">
                                    <label className="flex items-center gap-2 text-[14px] font-medium text-[#111827] mb-2" htmlFor="court">
                                        <span className="material-symbols-outlined text-[18px] text-[#6B7280]">gavel</span>
                                        Court Level
                                    </label>
                                    <select className="w-full" id="court" value={formData.court || ''} onChange={handleChange}>
                                        <option value="">Select court</option>
                                        <option value="District Court">District Court</option>
                                        <option value="High Court">High Court</option>
                                        <option value="Supreme Court">Supreme Court</option>
                                        <option value="Tribunal">Tribunal</option>
                                    </select>
                                    {errors.court && <div className="text-[13px] text-[#B45309] mt-2">{errors.court}</div>}
                                </div>
                                <div className="flex flex-col">
                                    <label className="flex items-center gap-2 text-[14px] font-medium text-[#111827] mb-2" htmlFor="opposingPartyType">
                                        <span className="material-symbols-outlined text-[18px] text-[#6B7280]">groups</span>
                                        Opposing Party Type
                                    </label>
                                    <select className="w-full" id="opposingPartyType" value={formData.opposingPartyType || ''} onChange={handleChange}>
                                        <option value="">Select party type</option>
                                        <option value="Individual citizen">Individual citizen</option>
                                        <option value="Company or private entity">Company or private entity</option>
                                        <option value="NGO or trust">NGO or trust</option>
                                        <option value="Another government department">Another government department</option>
                                    </select>
                                    {errors.opposingPartyType && <div className="text-[13px] text-[#B45309] mt-2">{errors.opposingPartyType}</div>}
                                </div>
                            </div>
                        </section>

                        {/* 3. Document Upload */}
                        <section className="tactile-panel p-8">
                            <div className="flex items-center gap-3 mb-6 border-b border-[#E5E7EB] pb-4">
                                <span className="material-symbols-outlined text-[#1E3A5F] text-[28px]">upload_file</span>
                                <h2 className="text-[24px] font-semibold text-[#111827]">Document Upload</h2>
                            </div>

                            {/* Upload zone — shown when uploadedFile is null and not uploading */}
                            {!uploadedFile && !uploadingFile && (
                                <div
                                    className="rounded-xl p-12 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200"
                                    style={{
                                        border: '2px dashed #D1D5DB',
                                        background: '#F9FAFB'
                                    }}
                                    onClick={() => document.getElementById('judgment-upload').click()}
                                >
                                    <span className="material-symbols-outlined text-[#9CA3AF] text-[48px] mb-4">cloud_upload</span>
                                    <span className="text-[16px] font-semibold text-[#111827] mb-2">
                                        Drop Judgment Copy Here or Browse Files
                                    </span>
                                    <span className="text-[14px] text-[#6B7280]">
                                        Accepted Formats: PDF · Maximum Size: 50 MB
                                    </span>
                                    <input
                                        className="hidden"
                                        id="judgment-upload"
                                        type="file"
                                        accept="application/pdf"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) handleFileUpload(file);
                                        }}
                                    />
                                </div>
                            )}

                            {/* Uploading state */}
                            {uploadingFile && (
                                <div
                                    className="rounded-xl p-12 flex flex-col items-center justify-center text-center"
                                    style={{
                                        border: '2px dashed #D1D5DB',
                                        background: '#F9FAFB'
                                    }}
                                >
                                    <svg className="animate-spin h-8 w-8 text-[#1E3A5F] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span className="text-[16px] font-medium text-[#111827]">
                                        Uploading to secure storage...
                                    </span>
                                </div>
                            )}

                            {/* SECTION A — Legal provisions tag list (Always visible) */}
                            <div className="mt-6 flex flex-col gap-2">
                                <span style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '12px', color: '#A39E99' }}>
                                    Legal provisions cited
                                </span>
                                <div className="flex flex-wrap gap-2 items-center mt-1">
                                    {(formData.legalProvisions || []).map((prov, i) => (
                                        <div
                                            key={i}
                                            style={{
                                                background: '#F0F5F2',
                                                border: '1px solid #E5E7EB',
                                                borderRadius: '20px',
                                                padding: '4px 10px',
                                                fontFamily: "'Instrument Sans', sans-serif",
                                                fontSize: '13px',
                                                color: '#111827',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px'
                                            }}
                                        >
                                            {prov}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveProvision(i)}
                                                style={{ color: '#9CA3AF', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                                                className="hover:text-[#B45309] flex items-center"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">close</span>
                                            </button>
                                        </div>
                                    ))}
                                    {showAddProvision ? (
                                        <input
                                            type="text"
                                            autoFocus
                                            value={newProvision}
                                            onChange={(e) => setNewProvision(e.target.value)}
                                            onKeyDown={handleAddProvision}
                                            onBlur={handleAddProvision}
                                            className="border border-[#1E3A5F] rounded-full px-4 py-1.5 text-[14px] outline-none shadow-sm h-8 bg-white w-40"
                                        />
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setShowAddProvision(true)}
                                            style={{
                                                border: '1px dashed #D4CFC9',
                                                borderRadius: '20px',
                                                padding: '4px 12px',
                                                fontFamily: "'Instrument Sans', sans-serif",
                                                fontSize: '13px',
                                                color: '#4B5563',
                                                background: 'transparent',
                                                cursor: 'pointer'
                                            }}
                                            className="flex items-center"
                                        >
                                            + Add provision
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* SECTION B — Extracted fields panel (Conditional on upload) */}
                            {uploadedFile && (
                                <div className="mt-6 flex flex-col gap-5 bg-[#F9FAFB] p-6 rounded-xl border border-[#E5E7EB]">

                                    {/* PART A — File confirmation row */}
                                    <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                                        <div className="flex items-center gap-3">
                                            <span className="material-symbols-outlined text-[#1E3A5F] text-[32px]">description</span>
                                            <div className="flex flex-col">
                                                <span className="text-[14px] font-semibold text-[#111827]">{uploadedFile.name}</span>
                                                <span className="text-[12px] text-[#6B7280]">{(uploadedFile.size / 1024).toFixed(0)} KB</span>
                                                {judgmentFilePath && (
                                                    <span style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '12px', color: '#3B7A16' }}>
                                                        ✓ Securely stored
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={removeFile}
                                            className="text-[#B45309] hover:underline text-[13px] font-semibold"
                                        >
                                            Remove File
                                        </button>
                                    </div>

                                    {/* PART B — Instruction note */}
                                    <div style={{
                                        background: '#F0F5F2',
                                        borderLeft: '3px solid #1E3A5F',
                                        borderRadius: '0 6px 6px 0',
                                        padding: '10px 14px',
                                        marginBottom: '14px'
                                    }}>
                                        <p style={{
                                            fontFamily: "'Instrument Sans', sans-serif",
                                            fontSize: '13px',
                                            color: '#3B7A16',
                                            margin: 0
                                        }}>
                                            Judgment uploaded. Please fill in the fields below based on the document.
                                        </p>
                                    </div>

                                    {/* PART C — Parties row */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-[12px]">
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[13px] font-semibold text-[#6B7280] uppercase tracking-wider" style={{ fontFamily: "'Instrument Sans', sans-serif" }}>Appellant</label>
                                            <input
                                                type="text"
                                                className="w-full bg-white"
                                                placeholder="Party before v."
                                                value={formData.judgmentAppellant || ''}
                                                onChange={(e) => setFormData(prev => ({ ...prev, judgmentAppellant: e.target.value }))}
                                            />
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[13px] font-semibold text-[#6B7280] uppercase tracking-wider" style={{ fontFamily: "'Instrument Sans', sans-serif" }}>Respondent</label>
                                            <input
                                                type="text"
                                                className="w-full bg-white"
                                                placeholder="Party after v."
                                                value={formData.judgmentRespondent || ''}
                                                onChange={(e) => setFormData(prev => ({ ...prev, judgmentRespondent: e.target.value }))}
                                            />
                                        </div>
                                    </div>

                                    {/* PART E — Court and year row */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[13px] font-semibold text-[#6B7280] uppercase tracking-wider" htmlFor="judgmentCourt" style={{ fontFamily: "'Instrument Sans', sans-serif" }}>
                                                Court that passed judgment
                                            </label>
                                            <select className="w-full bg-white" id="judgmentCourt" value={formData.judgmentCourt || ''} onChange={handleChange}>
                                                <option value="">Select court</option>
                                                <option value="Delhi High Court">Delhi High Court</option>
                                                <option value="Bombay High Court">Bombay High Court</option>
                                                <option value="Madras High Court">Madras High Court</option>
                                                <option value="Calcutta High Court">Calcutta High Court</option>
                                                <option value="Allahabad High Court">Allahabad High Court</option>
                                                <option value="Punjab and Haryana High Court">Punjab and Haryana High Court</option>
                                                <option value="Supreme Court">Supreme Court</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <label className="text-[13px] font-semibold text-[#6B7280] uppercase tracking-wider" htmlFor="judgmentYear" style={{ fontFamily: "'Instrument Sans', sans-serif" }}>
                                                Judgment year
                                            </label>
                                            <input
                                                className="w-full bg-white"
                                                id="judgmentYear"
                                                type="number"
                                                min="1950"
                                                max={new Date().getFullYear()}
                                                value={formData.judgmentYear !== undefined ? formData.judgmentYear : new Date().getFullYear()}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>

                                    {/* PART F — Case number */}
                                    <div className="flex flex-col gap-2">
                                        <label className="text-[13px] font-semibold text-[#6B7280] uppercase tracking-wider" style={{ fontFamily: "'Instrument Sans', sans-serif" }}>
                                            Case number (optional)
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full bg-white"
                                            placeholder="e.g. W.P.(C) 1234/2023"
                                            value={formData.judgmentCaseNumber || ''}
                                            onChange={(e) => setFormData(prev => ({ ...prev, judgmentCaseNumber: e.target.value }))}
                                        />
                                    </div>

                                    {/* PART G — Confirmation note at bottom */}
                                    <p style={{
                                        fontFamily: "'Instrument Sans', sans-serif",
                                        fontSize: '12px',
                                        color: '#6B7280',
                                        fontStyle: 'italic',
                                        margin: 0
                                    }}>
                                        Please confirm all fields match the uploaded judgment before proceeding.
                                    </p>

                                </div>
                            )}
                        </section>

                        {/* 4. Override Review */}
                        <section className="tactile-panel p-8">
                            <div className="flex items-center gap-3 mb-6 border-b border-[#E5E7EB] pb-4">
                                <span className="material-symbols-outlined text-[#1E3A5F] text-[28px]">policy</span>
                                <h2 className="text-[24px] font-semibold text-[#111827]">Override Review</h2>
                            </div>
                            <div className="flex flex-col gap-8">
                                <div className="flex flex-col">
                                    <span className="text-[15px] text-[#111827] font-medium">Does this case involve a constitutional question?</span>
                                    {renderSegmentedControl('involvesConstitutionalQuestion', [
                                        { label: 'YES', value: 'yes' },
                                        { label: 'NO', value: 'no' }
                                    ])}
                                    {errors.involvesConstitutionalQuestion && <div className="text-[13px] text-[#B45309] mt-2">{errors.involvesConstitutionalQuestion}</div>}
                                </div>
                                
                                <div className="flex flex-col">
                                    <span className="text-[15px] text-[#111827] font-medium">Has the limitation period expired?</span>
                                    {renderSegmentedControl('limitationExpired', [
                                        { label: 'YES', value: 'yes' },
                                        { label: 'NO', value: 'no' }
                                    ])}
                                    {errors.limitationExpired && <div className="text-[13px] text-[#B45309] mt-2">{errors.limitationExpired}</div>}
                                </div>
                                
                                <div className="flex flex-col">
                                    <span className="text-[15px] text-[#111827] font-medium">Is the opposing party open to ADR?</span>
                                    {renderSegmentedControl('adrWillingness', [
                                        { label: 'YES', value: 'yes' },
                                        { label: 'NO', value: 'no' },
                                        { label: 'UNKNOWN', value: 'unknown' }
                                    ])}
                                    {errors.adrWillingness && <div className="text-[13px] text-[#B45309] mt-2">{errors.adrWillingness}</div>}
                                </div>
                            </div>
                        </section>

                        {/* 5. Case Summary */}
                        {!uploadedFile && !judgmentFilePath && (
                            <section className="tactile-panel p-8">
                                <div className="flex items-center gap-3 mb-6 border-b border-[#E5E7EB] pb-4">
                                    <span className="material-symbols-outlined text-[#1E3A5F] text-[28px]">summarize</span>
                                    <h2 className="text-[24px] font-semibold text-[#111827]">5. Case Summary</h2>
                                </div>

                                <div>
                                    <div style={{
                                        background: '#FEF3C7',
                                        borderLeft: '3px solid #EF9F27',
                                        borderRadius: '0 6px 6px 0',
                                        padding: '10px 14px',
                                        marginBottom: '14px'
                                    }}>
                                        <p style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '13px', color: '#92500B', margin: 0 }}>
                                            No judgment uploaded. If this case is escalated to a senior officer, they will rely entirely on your written summary to make a decision. A minimum of 100 words is required.
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label htmlFor="caseSummary" style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: '13px', color: '#3D3733' }}>
                                            Case Summary *
                                        </label>
                                        <textarea
                                            id="caseSummary"
                                            value={formData.caseSummary || ''}
                                            onChange={(e) => setFormData(prev => ({ ...prev, caseSummary: e.target.value }))}
                                            rows={8}
                                            placeholder="Describe the case in detail — the nature of the dispute, the adverse judgment, the key legal questions involved, and why the department is considering an appeal. Minimum 100 words required for escalated cases."
                                            style={{
                                                width: '100%',
                                                border: '1px solid #D4CFC9',
                                                borderRadius: '6px',
                                                fontFamily: "'Instrument Sans', sans-serif",
                                                fontSize: '14px',
                                                padding: '10px 12px'
                                            }}
                                        />
                                        <div style={{ textAlign: 'right', fontFamily: "'Instrument Sans', sans-serif", fontSize: '12px', color: wordCount < 100 ? '#991B1B' : '#3B7A16' }}>
                                            {wordCount < 100 ? `${wordCount} / 100 words minimum` : `${wordCount} words ✓`}
                                        </div>
                                        {errors.caseSummary && <div className="text-[12px] text-[#991B1B] mt-1" style={{ fontFamily: "'Instrument Sans', sans-serif" }}>{errors.caseSummary}</div>}
                                    </div>
                                </div>
                            </section>
                        )}


                        <div className="mt-8">
                            <button onClick={handleAnalyse} className="w-full bg-[#C9A66B] hover:bg-[#D6B77A] text-[#0B1F3A] text-[18px] font-semibold py-4 rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-2 hover:-translate-y-0.5">
                                Analyse Case 
                                <span className="material-symbols-outlined text-[24px]">arrow_forward</span>
                            </button>
                        </div>
                    </article>

                </div>
            </div>
        </main>
    );
}
