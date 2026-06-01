const OLLAMA_URL = "http://localhost:11434/api/generate"
const MODEL = "llama3.2"

export async function generateLegalAnalysis(
  result, 
  onChunk
) {
  const prompt = `
You are a senior government legal advisor in India 
specialising in the National Litigation Policy 2010.

A case has been evaluated by the TechForJustice 
litigation management system. Below is the full 
evaluation result. Write a formal legal memo 
explaining this disposition decision.

CASE DETAILS:
Department: ${result.department}
Ministry: ${result.ministry}
Category: ${result.category}
Claim Amount: ₹${result.claimAmount} lakhs
Court Level: ${result.court}

VERDICT: ${result.verdictTitle}

RULE ENGINE FINDINGS:
Layer 1 — Monetary Threshold: 
${result.layers.layer1.explanation}
Source: ${result.layers.layer1.source}

Layer 2 — Constitutional Override: 
${result.layers.layer2.explanation}
Source: ${result.layers.layer2.source}

Layer 3 — ADR Suitability: 
${result.layers.layer3.explanation}
Source: ${result.layers.layer3.source}

Layer 4 — Consistency Check: 
${result.layers.layer4.explanation}
Source: ${result.layers.layer4.source}

SIMILAR CASES FOUND: 
${result.similarCases.length} cases
Win rate: ${result.similarCasesSummary?.winRate ?? 'N/A'}%

Write a formal legal memo with exactly 
three paragraphs:

Paragraph 1 — DISPOSITION RATIONALE:
Explain in precise legal language why this 
specific verdict was reached. Reference the 
specific NLP provisions and rule layers that 
determined the outcome. Be specific to this 
case's facts, not generic.

Paragraph 2 — RISK ASSESSMENT:
Identify the specific legal risks if the 
department proceeds against this recommendation. 
Reference similar case outcomes where relevant. 
Cite constitutional provisions or NLP sections 
that support the risk analysis.

Paragraph 3 — RECOMMENDED NEXT STEPS:
Give the officer 3 specific, actionable steps 
to take immediately based on this verdict. 
Be precise about timelines, authorities to 
involve, and documents required.

Write in formal Indian government legal 
memo style. Use precise legal language. 
Do not use bullet points — only paragraphs. 
Do not add any preamble or sign-off. 
Start directly with Paragraph 1.
`

  const response = await fetch(OLLAMA_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      prompt: prompt,
      stream: true,
      options: {
        temperature: 0.3,
        top_p: 0.9,
        num_predict: 600
      }
    })
  })

  if (!response.ok) {
    throw new Error(
      `Ollama error: ${response.status}`
    )
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value)
    const lines = chunk.split('\n').filter(Boolean)

    for (const line of lines) {
      try {
        const parsed = JSON.parse(line)
        if (parsed.response) {
          onChunk(parsed.response)
        }
      } catch {
        // skip malformed chunks
      }
    }
  }
}

export async function generateADRNotice(
  result,
  onChunk
) {
  const today = new Date().toLocaleDateString(
    'en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }
  )

  const prompt = `
You are a senior government legal officer 
in India drafting an official pre-litigation 
settlement notice under the National 
Litigation Policy 2010.

CASE DETAILS:
Department: ${result.department}
Ministry: ${result.ministry}
Case Category: ${result.category}
Claim Amount: ₹${result.claimAmount} lakhs
Court Level: ${result.court}
ADR Mechanism Recommended: 
  ${result.layers.layer3.mechanism}
Date: ${today}
Case Reference: ${result.caseRef}

Draft a formal pre-litigation settlement 
notice from the government department 
to the opposing party.

The notice must follow this exact structure:

PART 1 — HEADER (no label needed):
From: [Department name], [Ministry]
To: The Opposing Party
Date: ${today}
Reference: ${result.caseRef}
Subject: Pre-Litigation Settlement Notice 
under National Litigation Policy 2010

PART 2 — OPENING (label: 1. BACKGROUND):
One paragraph identifying the dispute, 
the claim amount, and the legal provisions 
involved. Reference the ${result.category} 
nature of the dispute formally.

PART 3 — POLICY BASIS 
(label: 2. POLICY MANDATE):
One paragraph citing the National 
Litigation Policy 2010 Section 6 which 
mandates the government to exhaust ADR 
mechanisms before approaching courts. 
Cite the specific ADR mechanism 
recommended: ${result.layers.layer3.mechanism}.
Reference the Legal Services Authorities 
Act 1987 where appropriate.

PART 4 — INVITATION TO SETTLE 
(label: 3. INVITATION TO SETTLE):
One paragraph formally inviting the 
opposing party to participate in 
${result.layers.layer3.mechanism}.
State that the department believes 
the dispute can be resolved without 
court intervention.
State a 30-day response window.

PART 5 — CONSEQUENCES 
(label: 4. CONSEQUENCES OF NON-RESPONSE):
One short paragraph stating that if no 
response is received within 30 days, 
the department will be constrained to 
pursue appropriate legal remedies while 
reserving all rights.

PART 6 — CLOSING:
"Yours faithfully,"
[Authorised Signatory]
[Department name]
[Ministry]
"For and on behalf of the Government of India"

Write in formal Indian government 
correspondence style.
Use precise legal language.
Do not add any text outside this structure.
Start directly with the FROM line.
`

  const response = await fetch(
    'http://localhost:11434/api/generate',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama3.2',
        prompt: prompt,
        stream: true,
        options: {
          temperature: 0.2,
          top_p: 0.9,
          num_predict: 700
        }
      })
    }
  )

  if (!response.ok) {
    throw new Error(
      `Ollama error: ${response.status}`
    )
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value)
    const lines = chunk
      .split('\n')
      .filter(Boolean)

    for (const line of lines) {
      try {
        const parsed = JSON.parse(line)
        if (parsed.response) {
          onChunk(parsed.response)
        }
      } catch {
        // skip malformed chunks
      }
    }
  }
}


