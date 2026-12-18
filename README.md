# Implementing iOS StoreKit and Google Play Billing Subscriptions (Triển khai Gói Đăng ký iOS StoreKit và Google Play Billing)

> **Category / Danh mục:** Mobile, Desktop & Extensions | **Repository:** `vbc-official/mob-in-app-purchases-subscriptions` | **License:** MIT

- **EN:** Implements compliant iOS StoreKit 2 and Google Play Billing v6+ subscriptions and in-app purchases with server-side entitlement verification and webhooks.
- **VI:** **Triển khai Gói Đăng ký iOS StoreKit và Google Play Billing** - Triển khai gói đăng ký và mua hàng trong ứng dụng tuân thủ chuẩn iOS StoreKit 2 và Google Play Billing v6+ kèm xác thực quyền lợi phía server và webhooks.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Implementing iOS StoreKit and Google Play Billing Subscriptions** (**Triển khai Gói Đăng ký iOS StoreKit và Google Play Billing**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Adding auto-renewing subscriptions, consumables, or non-consumable unlocks to mobile apps.
- Migrating legacy StoreKit 1 or Play Billing v4 implementations to StoreKit 2 and Billing v6+.
- Building backend receipt/token validation with App Store Server Notifications V2 and RTDN.

**Sample Prompts (EN / VI):**
- *"Use `mob-in-app-purchases-subscriptions` to execute Implementing iOS StoreKit and Google Play Billing Subscriptions for my current project."*
- *"Áp dụng skill `mob-in-app-purchases-subscriptions` (Triển khai Gói Đăng ký iOS StoreKit và Google Play Billing) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Implementing iOS StoreKit and Google Play Billing Subscriptions."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Never trust client-side purchase state alone; verify entitlements on a backend server.
- Always finish/acknowledge transactions only after entitlement persistence succeeds.
- Provide a visible Restore Purchases flow and clear subscription management/cancellation links.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Product Catalog** | Product IDs, subscription tiers, billing periods, intro offers, and grace periods. |
| **SDK Strategy** | Native StoreKit 2 + Play Billing v6+ or RevenueCat/Adapty wrapper. |
| **Backend Webhook Endpoints** | HTTPS endpoints for Apple App Store Server Notifications V2 and Google RTDN (Pub/Sub). |
| **Entitlement Rules** | Cross-platform sharing, family sharing, and offline grace-period caching rules. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Product Catalog": "<Product IDs, subscription tiers, billing periods>",
  "SDK Strategy": "<Native StoreKit 2 + Play Billing v6+ or RevenueC>",
  "Backend Webhook Endpoints": "<HTTPS endpoints for Apple App Store Server Notif>",
  "Entitlement Rules": "<Cross-platform sharing, family sharing, and offl>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Configure Store Products and Test Accounts
  - Define subscription groups, base plans, offers, and pricing tiers in App Store Connect and Google Play Console.
  - Set up StoreKit Configuration files for local Xcode testing and License Testers in Play Console.

### Step 2: Implement Client Purchase and Restore Flows
  - Fetch localized product prices and offer eligibility dynamically from the store.
  - Handle pending (Ask to Buy / slow cash), cancelled, and success states without blocking UI.

### Step 3: Verify Purchases Server-Side
  - Verify Apple JWS signed transactions via App Store Server API and Google purchases via Play Developer API.
  - Acknowledge Android purchases within 3 days and call Transaction.finish() on iOS after backend confirmation.

### Step 4: Process Server-to-Server Lifecycle Webhooks
  - Handle renewal, billing retry, grace period, revocation, and expiration events via Apple V2 and Google RTDN.
  - Update user entitlement records idempotently using originalTransactionId or purchaseToken.

### Step 5: Test Edge Cases and Store Compliance
  - Test upgrades, downgrades, billing grace periods, and refunds in Sandbox / Internal Testing.
  - Verify paywall disclosures include price, renewal cadence, privacy policy, and terms of use.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Google Play automatically refunds unacknowledged purchases after 3 days (72 hours); always acknowledge server-side or post-sync.
- StoreKit 2 transactions are JWS-signed; verify signature chains against Apple Root CA before granting access.
- Bind purchases to an obfuscated/appAccountToken UUID to prevent cross-account entitlement hijacking.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Calling finishTransaction() before the backend confirms receipt persistence, losing paid entitlements on network drops.
- [!] Hardcoding prices or currency symbols in the UI instead of rendering store-localized price strings.
- [!] Omitting a Restore Purchases button on iOS paywalls, triggering App Review Guideline 3.1.1 rejection.

### Verification Checklist
- [ ] Store product configuration and localized paywall UI with Restore Purchases.
- [ ] Client purchase flow handling success, pending, cancelled, and interrupted transactions.
- [ ] Backend verification service + App Store V2 / Google RTDN webhook handlers.
- [ ] Sandbox test evidence covering purchase, renewal, grace period, and refund.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/mob-in-app-purchases-subscriptions.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\mob-in-app-purchases-subscriptions` (Windows) or `~/.gemini/config/plugins/mob-in-app-purchases-subscriptions` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/mob-in-app-purchases-subscriptions/` into `.agents/skills/mob-in-app-purchases-subscriptions` or `.claude/skills/mob-in-app-purchases-subscriptions`.

### Repository Layout / Cấu trúc tệp
```text
mob-in-app-purchases-subscriptions/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/mob-in-app-purchases-subscriptions/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
