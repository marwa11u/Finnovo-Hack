// Demo responses for testing without API key
export const DEMO_AGENT_RESPONSES = {
  COMPLIANCE_OFFICER: {
    content: `I've reviewed the application and documents for this loan request.

**Document Verification Results:**
- National ID (CIN): ✅ Uploaded (Verified)
- Salary Certificate: ✅ Uploaded (Verified)
- Payslips (3 months): ✅ Uploaded (Verified)
- CNSS History: ❌ Missing
- Bank Statement (3 months): ✅ Uploaded (Verified)
- Quote/Estimate: ✅ Uploaded (Verified)
- Proof of Address: ❌ Missing

**Compliance Analysis:**
- CIN Format: Valid (8 digits)
- KYC Requirements: Partially met
- AML Screening: No red flags identified
- BCT Regulations: Generally compliant

**Missing Documentation:**
- CNSS History: Required for employment verification
- Proof of Address: Required for identity verification

**Compliance Verdict:** ⚠️ CONDITIONAL

The application meets most compliance requirements but is missing critical documentation (CNSS history and proof of address). These must be submitted before final approval. Once provided, the application can proceed to underwriting.

**Action Required:** Submit missing documents within 5 business days.`,
    toolOutput: {
      documentStatus: [
        { type: "National ID (CIN)", status: "verified", message: "8-digit format valid" },
        { type: "Salary Certificate", status: "verified", message: "Official company letterhead" },
        { type: "Payslips (3 months)", status: "verified", message: "Consistent income shown" },
        { type: "CNSS History", status: "missing", message: "Required for employment verification" },
        { type: "Bank Statement (3 months)", status: "verified", message: "Regular income deposits" },
        { type: "Quote/Estimate", status: "verified", message: "Valid business quote" },
        { type: "Proof of Address", status: "missing", message: "Required for KYC" }
      ]
    }
  },

  CUSTOMER_ADVOCATE: {
    content: `I've analyzed this application from the applicant's perspective.

**Affordability Analysis:**
- Monthly Income: 3,000 TND
- Loan Amount: 10,000 TND
- Loan Term: 24 months
- Estimated Monthly Payment: ~450 TND
- DTI Ratio: 15% (excellent)

**Debt-to-Income Assessment:**
- Current DTI: 15% (well below 43% threshold)
- Disposable Income: 2,550 TND/month
- Affordability Status: ✅ STRONG

**Segment Analysis:**
- Age Group: Working-age professional
- First-time Borrower: Yes
- Credit History: Limited but positive
- Employment: Stable (shown by salary consistency)

**Recommendation:**
This applicant demonstrates strong repayment capacity with a DTI ratio of only 15%. The loan payment represents just 15% of monthly income, leaving ample room for living expenses and financial emergencies.

As a customer advocate, I strongly recommend APPROVAL. This profile represents an underserved segment (first-time borrower) with proven ability to repay. The risk of default is minimal given the healthy DTI and stable employment.

**Customer Verdict:** ✅ RECOMMEND FOR APPROVAL`,
    toolOutput: {
      dtiAnalysis: {
        ratio: 15,
        status: "healthy",
        monthlyIncome: 3000,
        monthlyDebtPayments: 450,
        disposableIncome: 2550
      },
      segmentTags: ["First-time borrower", "Young professional", "Limited credit history"],
      affordabilityStatus: "Strong"
    }
  },

  RISK_MANAGER: {
    content: `I've conducted a comprehensive risk assessment for this application.

**FICO Score Breakdown (Tunisian Model):**
- Payment History: 30/35 (Good - no defaults indicated)
- Employment Stability: 20/25 (Stable job shown)
- Assets & Net Worth: 12/20 (Modest asset base)
- Credit Utilization: 8/10 (Low utilization)
- Credit History: 5/10 (Limited but positive)

**Total FICO Score: 725/850** (Good)

**Centrale des Chèques Status:**
- No incidents found
- Clean banking history
- No bounced checks reported

**Risk Assessment:**
- PD (Probability of Default): 2.8%
- LGD (Loss Given Default): 35%
- EL (Expected Loss): 0.98%

**Collateral Evaluation:**
- No collateral provided (unsecured loan)
- Reliance on income-based repayment

**Risk Analysis:**
The FICO score of 725 indicates good creditworthiness. The low PD of 2.8% suggests strong repayment probability. However, this is an unsecured loan, which increases the risk exposure.

**Risk Verdict:** ✅ ACCEPTABLE RISK

This application falls within acceptable risk parameters. The 725 FICO score, clean Centrale des Chèques history, and healthy DTI ratio support a positive risk decision. The unsecured nature is mitigated by the strong income stability.

**Recommendation:** APPROVE with standard monitoring`,
    toolOutput: {
      ficoScore: {
        paymentHistory: 30,
        employment: 20,
        assets: 12,
        utilization: 8,
        history: 5,
        total: 725
      },
      riskMetrics: {
        pd: 2.8,
        lgd: 35,
        el: 0.98
      },
      centraleStatus: {
        hasIncidents: false,
        incidentCount: 0,
        status: "clear"
      }
    }
  },

  PRODUCT_STRATEGIST: {
    content: `I've evaluated this application from a business development perspective.

**Product Fit Analysis:**
- Loan Type: Personal Loan
- Loan Amount: 10,000 TND
- Purpose: Home renovation
- Fit Score: 72/100
- Product Match: ✅ Good

**Revenue Analysis:**
- Interest Income (estimated): ~1,800 TND over 24 months
- Fee Income: ~150 TND (processing, administration)
- Total Revenue: ~1,950 TND
- Lifetime Value Potential: High

**Cross-Selling Opportunities:**
1. **Savings Account** - High probability (78%)
2. **Insurance Products** - Medium probability (45%)
3. **Credit Card** - Medium probability (52%)
4. **Mobile Banking** - High probability (85%)

**Market Position:**
- Customer Segment: Mass market with good credit
- Relationship Potential: High (young professional)
- Product Suite Fit: Good (personal loan meets needs)

**Strategic Assessment:**
This customer represents an ideal acquisition for the bank. The loan amount and purpose suggest responsible use (home improvement) rather than frivolous consumption. The good credit score and stable employment indicate long-term relationship potential.

**Business Verdict:** ✅ STRONG RECOMMENDATION

From a product and revenue perspective, this application is very attractive. The customer fits our target market for personal loans and shows high potential for cross-selling additional products.

**Strategic Recommendation:** APPROVE and prioritize for customer relationship development.`,
    toolOutput: {
      fitScore: 72,
      crossSellOpportunities: [
        { product: "Savings Account", probability: 78 },
        { product: "Insurance Products", probability: 45 },
        { product: "Credit Card", probability: 52 },
        { product: "Mobile Banking", probability: 85 }
      ],
      revenuePotential: "High",
      lifetimeValue: "High"
    }
  },

  LOAN_OFFICER: {
    content: `I've reviewed all agent inputs and synthesized the complete analysis for this loan application.

**Summary of Agent Recommendations:**

**Compliance Officer:** ⚠️ CONDITIONAL
- Missing documentation: CNSS history, proof of address
- Generally compliant with BCT regulations
- Action: Request missing documents

**Customer Advocate:** ✅ RECOMMENDS APPROVAL
- DTI ratio: 15% (excellent)
- Strong repayment capacity demonstrated
- Underserved segment with good potential
- Verdict: Strong candidate for approval

**Risk Manager:** ✅ ACCEPTABLE RISK
- FICO score: 725 (Good)
- PD: 2.8%, LGD: 35%, EL: 0.98%
- Clean Centrale des Chèques history
- Verdict: Within risk appetite

**Product Strategist:** ✅ STRONG RECOMMENDATION
- Good product fit (72/100)
- High lifetime value potential
- Strong cross-selling opportunities
- Verdict: Approve for business development

**Final Decision Synthesis:**

**Strengths:**
- Excellent DTI ratio (15%) showing strong affordability
- Good credit score (725) with clean banking history
- Stable employment and income
- Responsible loan purpose (home improvement)
- High relationship potential

**Areas of Concern:**
- Missing documentation (CNSS history, proof of address)
- First-time borrower (limited credit history)
- Unsecured loan (no collateral)

**Risk/Reward Analysis:**
The strong repayment capacity (15% DTI), good credit score (725), and clean banking history significantly outweigh the concerns. The missing documentation is easily remedied and doesn't indicate underlying risk.

**FINAL VERDICT:** ✅ **APPROVE** (Conditional)

**Conditions:**
1. Submit missing documents (CNSS history, proof of address) within 5 business days
2. Standard interest rate applies
3. Monitor repayment for first 6 months

**Rationale:**
This application meets our credit standards and represents a good risk. The applicant demonstrates strong repayment capacity with a DTI ratio well below our threshold. The clean Centrale des Chèques history and stable employment further support the creditworthiness.

This approval also aligns with our financial inclusion goals by supporting a first-time borrower from an underserved segment with strong fundamentals.

**Next Steps for Applicant:**
1. Submit missing documentation
2. Sign loan agreement
3. Funds disbursement within 48 hours after document completion

The loan committee has approved this application based on the demonstrated creditworthiness and repayment capacity of the applicant.`,
    toolOutput: {
      finalVerdict: "APPROVE",
      conditions: ["Submit missing documents within 5 days", "Standard interest rate", "Monitor first 6 months"],
      confidence: "High"
    }
  }
}
