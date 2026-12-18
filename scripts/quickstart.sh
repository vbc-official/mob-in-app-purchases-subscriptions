#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="082"
SKILL_SLUG="mob-in-app-purchases-subscriptions"
REPO_URL="https://github.com/vbc-official/mob-in-app-purchases-subscriptions.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Product Catalog" "Product IDs, subscription tiers, billing periods, intro offers, and grace periods."
  printf '  - %s: %s\n' "SDK Strategy" "Native StoreKit 2 + Play Billing v6+ or RevenueCat/Adapty wrapper."
  printf '  - %s: %s\n' "Backend Webhook Endpoints" "HTTPS endpoints for Apple App Store Server Notifications V2 and Google RTDN (Pub/Sub)."
  printf '  - %s: %s\n' "Entitlement Rules" "Cross-platform sharing, family sharing, and offline grace-period caching rules."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Store product configuration and localized paywall UI with Restore Purchases."
  printf '%s\n' "2. [ ] Client purchase flow handling success, pending, cancelled, and interrupted transactions."
  printf '%s\n' "3. [ ] Backend verification service + App Store V2 / Google RTDN webhook handlers."
  printf '%s\n' "4. [ ] Sandbox test evidence covering purchase, renewal, grace period, and refund."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
