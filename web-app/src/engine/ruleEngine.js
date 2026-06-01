// ============================================================
// TechForJustice — Rule Engine
// src/engine/ruleEngine.js
//
// Implements the four-layer decision framework based on the
// National Litigation Policy 2010 and associated circulars.
//
// Layer 1 — Monetary threshold check (NLP §4.2, CBDT circulars)
// Layer 2 — Constitutional / public interest override (NLP §3.1)
// Layer 3 — ADR suitability check (NLP §6)
// Layer 4 — Consistency check via similar cases (NLP §5.3)
// ============================================================

import casesData from "../db/cases.json";

// ------------------------------------------------------------
// MONETARY THRESHOLDS
// Source: NLP 2010 §4.2 and department-specific circulars
// Values are in ₹ lakhs
// ------------------------------------------------------------
const THRESHOLDS = {
  "Income Tax": {
    amount: 10,
    source: "CBDT Circular No. 3/2011",
    nlpRef: "NLP 2010 §4.2",
  },
  "Customs and Excise": {
    amount: 10,
    source: "CBEC Circular No. 975/09/2013",
    nlpRef: "NLP 2010 §4.2",
  },
  "Service and Employment": {
    amount: 2,
    source: "DoP&T OM No. 28034/1/2013",
    nlpRef: "NLP 2010 §4.2",
  },
  "Land Acquisition": {
    amount: 5,
    source: "Ministry of Law & Justice Circular 2012",
    nlpRef: "NLP 2010 §4.2",
  },
  "Contractual Payment": {
    amount: 15,
    source: "Ministry of Finance Circular 2015",
    nlpRef: "NLP 2010 §4.2",
  },
  "General Civil": {
    amount: 5,
    source: "NLP 2010 General Guidelines",
    nlpRef: "NLP 2010 §4.2",
  },
};

// ------------------------------------------------------------
// ADR SUITABILITY MAP
// Source: NLP 2010 §6, Legal Services Authorities Act 1987
// Defines which case types are inherently ADR-suitable
// and which ADR mechanism is recommended
// ------------------------------------------------------------
const ADR_SUITABILITY = {
  "Income Tax": {
    suitable: true,
    mechanism: "Pre-litigation settlement notice",
    condition: "Only if opposing party is willing to negotiate",
    source: "NLP 2010 §6 · CBDT Circular on settlement",
  },
  "Customs and Excise": {
    suitable: false,
    mechanism: null,
    condition: "Classification disputes require court determination",
    source: "NLP 2010 §6",
  },
  "Service and Employment": {
    suitable: true,
    mechanism: "Departmental conciliation committee",
    condition: "For individual service disputes only",
    source: "NLP 2010 §6 · DoPT guidelines",
  },
  "Land Acquisition": {
    suitable: true,
    mechanism: "Lok Adalat or settlement committee",
    condition: "For compensation quantum disputes",
    source:
      "Legal Services Authorities Act 1987 §22 · RFCTLARR Act 2013 §98",
  },
  "Contractual Payment": {
    suitable: true,
    mechanism: "Arbitration under Arbitration Act 1996",
    condition: "Where arbitration clause exists in contract",
    source: "Arbitration and Conciliation Act 1996 · NLP 2010 §6.1",
  },
  "General Civil": {
    suitable: true,
    mechanism: "Mediation under Section 89 CPC",
    condition: "For property and licensing disputes",
    source: "Section 89 CPC · NLP 2010 §6",
  },
};

// ------------------------------------------------------------
// LAYER 1 — MONETARY THRESHOLD CHECK
// If claim is below the threshold for this category,
// the case is automatically barred from appeal.
// No officer override is permitted at this layer.
// Source: NLP 2010 §4.2
// ------------------------------------------------------------
function checkThreshold(category, claimAmount) {
  const threshold = THRESHOLDS[category];

  if (!threshold) {
    return {
      passed: true,
      triggered: false,
      explanation: "No specific threshold defined for this category. Case proceeds to further evaluation.",
      source: "NLP 2010 General Guidelines",
    };
  }

  const isBarred = claimAmount < threshold.amount;

  return {
    passed: !isBarred,
    triggered: isBarred,
    claimAmount,
    thresholdAmount: threshold.amount,
    explanation: isBarred
      ? `Claim amount ₹${claimAmount} lakhs is below the mandatory ₹${threshold.amount} lakh threshold for ${category} matters. Appeal is barred under NLP policy. No officer override is permitted.`
      : `Claim amount ₹${claimAmount} lakhs exceeds the ₹${threshold.amount} lakh threshold for ${category} matters. Case is eligible for further evaluation.`,
    source: `${threshold.source} · ${threshold.nlpRef}`,
  };
}

// ------------------------------------------------------------
// LAYER 2 — CONSTITUTIONAL / PUBLIC INTEREST OVERRIDE
// Certain cases must be escalated to a senior officer
// regardless of monetary threshold or other factors.
// These cases cannot be disposed by a junior officer.
// Source: NLP 2010 §3.1, Constitutional law principles
// ------------------------------------------------------------
function checkConstitutionalOverride(inputs) {
  const {
    involvesConstitutionalQuestion,
    limitationExpired,
    opposingPartyType,
    claimAmount,
    legalProvisions,
  } = inputs;

  const triggers = [];

  // Constitutional question — bypasses all thresholds
  if (involvesConstitutionalQuestion === "yes") {
    triggers.push({
      reason: "Case involves a constitutional question",
      explanation:
        "Cases raising constitutional questions cannot be barred by monetary thresholds. The matter requires senior officer review and may require opinion from the Attorney General or Solicitor General.",
      source: "NLP 2010 §3.1 · Constitutional law principles",
    });
  }

  // Limitation has expired — flag for senior review
  if (limitationExpired === "yes") {
    triggers.push({
      reason: "Limitation period has expired",
      explanation:
        "Filing an appeal beyond the limitation period requires a condonation application. Senior officer must personally authorise this given the additional legal risk and cost involved.",
      source: "Limitation Act 1963 · NLP 2010 §3.2",
    });
  }

  // Opposing party is another government department
  if (opposingPartyType === "Another government department") {
    triggers.push({
      reason: "Inter-government department dispute",
      explanation:
        "Litigation between government departments is specifically discouraged under NLP policy. Senior officer must explore inter-departmental resolution before any court filing.",
      source: "NLP 2010 §7 · Responsible litigant doctrine",
    });
  }

  // Very high value case — senior oversight regardless
  if (claimAmount >= 100) {
    triggers.push({
      reason: `High-value case (₹${claimAmount} lakhs)`,
      explanation:
        "Cases involving claims above ₹100 lakhs require mandatory senior officer sign-off before any litigation decision is finalised.",
      source: "NLP 2010 §4.3",
    });
  }

  // Constitutional provisions in judgment
  const constitutionalProvisions = ["Article 14", "Article 21", "Article 226", "Article 32", "Article 300"];
  const hasConstitutionalProvision =
    legalProvisions &&
    legalProvisions.some((p) =>
      constitutionalProvisions.some((cp) => p.includes(cp))
    );

  if (hasConstitutionalProvision && involvesConstitutionalQuestion !== "yes") {
    triggers.push({
      reason: "Constitutional provisions cited in judgment",
      explanation:
        "The uploaded judgment cites constitutional provisions. Senior officer should confirm whether this raises a constitutional question before proceeding.",
      source: "NLP 2010 §3.1",
    });
  }

  return {
    triggered: triggers.length > 0,
    triggers,
    explanation:
      triggers.length > 0
        ? "One or more escalation conditions are met. This case must be reviewed by a senior officer before any disposition decision is made."
        : "No constitutional or public interest override conditions detected. Case proceeds through standard evaluation.",
    source: "NLP 2010 §3.1",
  };
}

// ------------------------------------------------------------
// LAYER 3 — ADR SUITABILITY CHECK
// Determines whether the case should be routed to ADR
// rather than proceeding to court.
// ADR routing is based on case TYPE, not case strength.
// Source: NLP 2010 §6, Legal Services Authorities Act 1987
// ------------------------------------------------------------
function checkADRSuitability(inputs) {
  const { category, adrWillingness, opposingPartyType, limitationExpired } = inputs;

  const adrProfile = ADR_SUITABILITY[category];

  if (!adrProfile || !adrProfile.suitable) {
    return {
      recommended: false,
      mechanism: null,
      explanation: `${category} disputes are generally not suitable for ADR as they require court determination on questions of law or statutory interpretation.`,
      source: "NLP 2010 §6",
    };
  }

  // ADR cannot proceed if party has refused
  if (adrWillingness === "no") {
    return {
      recommended: false,
      mechanism: null,
      explanation:
        "ADR routing is not possible as the opposing party has indicated unwillingness to negotiate. Case must proceed to court.",
      source: "NLP 2010 §6 · Legal Services Authorities Act 1987",
    };
  }

  // Limitation expiry blocks ADR
  if (limitationExpired === "yes") {
    return {
      recommended: false,
      mechanism: null,
      explanation:
        "Limitation period has expired. Settlement proceedings cannot revive a time-barred dispute. Court intervention is required for condonation.",
      source: "Limitation Act 1963",
    };
  }

  // Inter-government disputes — special ADR route
  if (opposingPartyType === "Another government department") {
    return {
      recommended: true,
      mechanism: "Inter-departmental arbitration panel",
      explanation:
        "Disputes between government departments must be resolved through inter-departmental mechanisms before approaching courts. Refer to the inter-ministerial dispute resolution panel.",
      source: "NLP 2010 §7 · GFR Rule 227",
      condition: adrProfile.condition,
    };
  }

  return {
    recommended: true,
    mechanism: adrProfile.mechanism,
    explanation: `This ${category} dispute is categorised as ADR-suitable under NLP guidelines. ${adrProfile.condition}. Pursuing ${adrProfile.mechanism} is recommended before filing an appeal.`,
    source: adrProfile.source,
    condition: adrProfile.condition,
  };
}

// ------------------------------------------------------------
// LAYER 4 — CONSISTENCY CHECK (SIMILAR CASES)
// Queries the cases database to find similar past cases.
// Similarity is based on: category + legal provisions + court.
// If 3 or more similar cases were lost, filing is discouraged.
// Source: NLP 2010 §5.3 · Responsible litigant doctrine
// ------------------------------------------------------------
function checkConsistency(inputs) {
  const { category, court, legalProvisions } = inputs;
  const allCases = casesData.cases;

  // Step 1 — Filter by category (hard match)
  const categoryMatches = allCases.filter(
    (c) => c.category === category
  );

  // Step 2 — Score each case by provision overlap
  const scoredCases = categoryMatches.map((c) => {
    let matchScore = 0;

    // Provision overlap — most important signal
    if (legalProvisions && legalProvisions.length > 0) {
      const overlap = c.legalProvisions.filter((p) =>
        legalProvisions.some(
          (ip) =>
            p.toLowerCase().includes(ip.toLowerCase()) ||
            ip.toLowerCase().includes(p.toLowerCase())
        )
      );
      matchScore += overlap.length * 35;
    }

    // Same court level
    if (c.court === court) {
      matchScore += 25;
    }

    // Recent cases weighted higher
    const age = new Date().getFullYear() - c.year;
    if (age <= 2) matchScore += 20;
    else if (age <= 4) matchScore += 10;
    else if (age <= 6) matchScore += 5;

    // Category match already filtered, add base score
    matchScore += 20;

    return {
      ...c,
      matchScore: Math.min(matchScore, 99), // cap at 99%
    };
  });

  // Step 3 — Keep cases with meaningful match score
  const similarCases = scoredCases
    .filter((c) => c.matchScore >= 40)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5); // show top 5

  if (similarCases.length === 0) {
    return {
      triggered: false,
      similarCases: [],
      winCount: 0,
      lossCount: 0,
      totalCount: 0,
      explanation:
        "No similar past cases found in the database for this combination of category and legal provisions. Insufficient data to apply the consistency check.",
      source: "NLP 2010 §5.3",
    };
  }

  // Step 4 — Count outcomes
  const losses = similarCases.filter(
    (c) => c.outcome === "government_lost"
  ).length;
  const wins = similarCases.filter(
    (c) => c.outcome === "government_won"
  ).length;
  const settled = similarCases.filter(
    (c) => c.outcome === "settled"
  ).length;
  const total = similarCases.length;
  const winRate = Math.round((wins / total) * 100);

  // Step 5 — NLP §5.3 threshold: 3+ losses → do not appeal
  const consistencyFails = losses >= 3;

  return {
    triggered: consistencyFails,
    similarCases,
    winCount: wins,
    lossCount: losses,
    settledCount: settled,
    totalCount: total,
    winRate,
    explanation: consistencyFails
      ? `The department has lost ${losses} out of ${total} similar cases on this legal point. NLP §5.3 directs against filing appeals where there is a documented pattern of losses on the same legal question. Appeal is not recommended.`
      : `The department has won ${wins} out of ${total} similar cases. No consistent losing pattern detected. The case may proceed to appeal subject to legal counsel's advice.`,
    source: "NLP 2010 §5.3 · Responsible litigant doctrine",
  };
}

// ------------------------------------------------------------
// MAIN ENGINE FUNCTION
// Runs all four layers in sequence and returns a complete
// decision object with verdict, explanation, rules applied,
// and similar cases for display in the UI.
// ------------------------------------------------------------
export function analyseCase(inputs) {
  const {
    department,
    ministry,
    category,
    claimAmount,
    court,
    opposingPartyType,
    involvesConstitutionalQuestion,
    limitationExpired,
    adrWillingness,
    legalProvisions, // extracted from uploaded judgment
  } = inputs;

  // --- Run all four layers ---
  const layer1 = checkThreshold(category, parseFloat(claimAmount));
  const layer2 = checkConstitutionalOverride({
    involvesConstitutionalQuestion,
    limitationExpired,
    opposingPartyType,
    claimAmount: parseFloat(claimAmount),
    legalProvisions,
  });
  const layer3 = checkADRSuitability({
    category,
    adrWillingness,
    opposingPartyType,
    limitationExpired,
  });
  const layer4 = checkConsistency({
    category,
    court,
    legalProvisions,
  });

  // --- Determine final verdict ---
  // Priority order:
  // 1. Constitutional override → ESCALATE (overrides everything including threshold bar)
  // 2. Threshold bar → DO NOT APPEAL
  // 3. ADR suitable → REFER TO ADR
  // 4. Consistency fails → DO NOT APPEAL
  // 5. All clear → PROCEED TO APPEAL

  let verdict;
  let verdictColour;
  let verdictTitle;
  let verdictExplanation;

  if (layer2.triggered) {
    verdict = "ESCALATE";
    verdictColour = "blue";
    verdictTitle = "Escalate to Senior Officer";
    verdictExplanation =
      "One or more conditions require mandatory senior officer review before any disposition decision can be made. This case cannot be disposed at officer level.";
  } else if (layer1.triggered) {
    verdict = "DO_NOT_APPEAL";
    verdictColour = "red";
    verdictTitle = "Do Not Appeal";
    verdictExplanation = `The claim amount is below the mandatory threshold for ${category} matters. Filing an appeal is barred under NLP policy. This decision cannot be overridden.`;
  } else if (layer3.recommended) {
    verdict = "REFER_ADR";
    verdictColour = "amber";
    verdictTitle = `Refer to ADR — ${layer3.mechanism}`;
    verdictExplanation =
      "This case clears the monetary threshold but is categorised as ADR-suitable. Pursuing settlement outside court is recommended before filing an appeal.";
  } else if (layer4.triggered) {
    verdict = "DO_NOT_APPEAL";
    verdictColour = "red";
    verdictTitle = "Do Not Appeal";
    verdictExplanation =
      "Similar past cases show a consistent pattern of government losses on this legal point. Appealing is not recommended under the NLP responsible litigant doctrine.";
  } else {
    verdict = "PROCEED_TO_APPEAL";
    verdictColour = "green";
    verdictTitle = "Proceed to Appeal";
    verdictExplanation =
      "This case clears all four evaluation layers. The department may proceed with filing an appeal subject to independent legal counsel review.";
  }

  // --- Assemble the full result object ---
  return {
    verdict,
    verdictColour,
    verdictTitle,
    verdictExplanation,

    // Case metadata
    caseRef: `LIT-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`,
    department,
    ministry,
    category,
    claimAmount,
    court,
    timestamp: new Date().toISOString(),

    // Layer results for the Rules Applied panel
    layers: {
      layer1: {
        label: "Layer 1 — Monetary Threshold",
        passed: layer1.passed,
        triggered: layer1.triggered,
        explanation: layer1.explanation,
        source: layer1.source,
      },
      layer2: {
        label: "Layer 2 — Constitutional Override",
        passed: !layer2.triggered,
        triggered: layer2.triggered,
        triggers: layer2.triggers,
        explanation: layer2.explanation,
        source: layer2.source,
      },
      layer3: {
        label: "Layer 3 — ADR Suitability",
        passed: !layer3.recommended,
        triggered: layer3.recommended,
        mechanism: layer3.mechanism,
        explanation: layer3.explanation,
        source: layer3.source,
      },
      layer4: {
        label: "Layer 4 — Consistency Check",
        passed: !layer4.triggered,
        triggered: layer4.triggered,
        explanation: layer4.explanation,
        source: layer4.source,
        winRate: layer4.winRate,
        winCount: layer4.winCount,
        lossCount: layer4.lossCount,
        totalCount: layer4.totalCount,
      },
    },

    // Similar cases for the Precedent Comparison panel
    similarCases: layer4.similarCases,
    similarCasesSummary: {
      total: layer4.totalCount,
      wins: layer4.winCount,
      losses: layer4.lossCount,
      settled: layer4.settledCount,
      winRate: layer4.winRate,
    },
  };
}
