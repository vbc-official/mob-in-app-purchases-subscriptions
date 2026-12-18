#!/usr/bin/env python3
"""Python runner and input validator for mob-in-app-purchases-subscriptions."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
