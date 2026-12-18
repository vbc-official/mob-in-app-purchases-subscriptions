#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
