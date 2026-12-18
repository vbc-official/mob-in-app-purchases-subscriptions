import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "082",
  "slug": "mob-in-app-purchases-subscriptions",
  "title": "Implementing iOS StoreKit and Google Play Billing Subscriptions",
  "description": "Implements compliant iOS StoreKit 2 and Google Play Billing v6+ subscriptions and in-app purchases with server-side entitlement verification and webhooks.",
  "category": "Mobile, Desktop & Extensions",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Product Catalog",
      "detail": "Product IDs, subscription tiers, billing periods, intro offers, and grace periods."
    },
    {
      "field": "SDK Strategy",
      "detail": "Native StoreKit 2 + Play Billing v6+ or RevenueCat/Adapty wrapper."
    },
    {
      "field": "Backend Webhook Endpoints",
      "detail": "HTTPS endpoints for Apple App Store Server Notifications V2 and Google RTDN (Pub/Sub)."
    },
    {
      "field": "Entitlement Rules",
      "detail": "Cross-platform sharing, family sharing, and offline grace-period caching rules."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Configure Store Products and Test Accounts",
      "actions": [
        "Define subscription groups, base plans, offers, and pricing tiers in App Store Connect and Google Play Console.",
        "Set up StoreKit Configuration files for local Xcode testing and License Testers in Play Console."
      ]
    },
    {
      "stepTitle": "Implement Client Purchase and Restore Flows",
      "actions": [
        "Fetch localized product prices and offer eligibility dynamically from the store.",
        "Handle pending (Ask to Buy / slow cash), cancelled, and success states without blocking UI."
      ]
    },
    {
      "stepTitle": "Verify Purchases Server-Side",
      "actions": [
        "Verify Apple JWS signed transactions via App Store Server API and Google purchases via Play Developer API.",
        "Acknowledge Android purchases within 3 days and call Transaction.finish() on iOS after backend confirmation."
      ]
    },
    {
      "stepTitle": "Process Server-to-Server Lifecycle Webhooks",
      "actions": [
        "Handle renewal, billing retry, grace period, revocation, and expiration events via Apple V2 and Google RTDN.",
        "Update user entitlement records idempotently using originalTransactionId or purchaseToken."
      ]
    },
    {
      "stepTitle": "Test Edge Cases and Store Compliance",
      "actions": [
        "Test upgrades, downgrades, billing grace periods, and refunds in Sandbox / Internal Testing.",
        "Verify paywall disclosures include price, renewal cadence, privacy policy, and terms of use."
      ]
    }
  ],
  "rules": [
    "Google Play automatically refunds unacknowledged purchases after 3 days (72 hours); always acknowledge server-side or post-sync.",
    "StoreKit 2 transactions are JWS-signed; verify signature chains against Apple Root CA before granting access.",
    "Bind purchases to an obfuscated/appAccountToken UUID to prevent cross-account entitlement hijacking."
  ],
  "pitfalls": [
    "Calling finishTransaction() before the backend confirms receipt persistence, losing paid entitlements on network drops.",
    "Hardcoding prices or currency symbols in the UI instead of rendering store-localized price strings.",
    "Omitting a Restore Purchases button on iOS paywalls, triggering App Review Guideline 3.1.1 rejection."
  ],
  "checklist": [
    "Store product configuration and localized paywall UI with Restore Purchases.",
    "Client purchase flow handling success, pending, cancelled, and interrupted transactions.",
    "Backend verification service + App Store V2 / Google RTDN webhook handlers.",
    "Sandbox test evidence covering purchase, renewal, grace period, and refund."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
