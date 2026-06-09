# Security Specification

## 1. Data Invariants
- Users can only read and write their own User documents.
- Campaigns, contents, and leads can only be accessed by authenticated organization members.
- SocialAccount adapters, Campaigns and other entities require structured schema integrity checks.
- System generated AI optimization notes or results are system controlled.
- Timestamps must correspond to the server's time request.

## 2. The "Dirty Dozen" Payloads
To secure our systems in a zero-trust model, we explicitly block:
1. **User Spoofing:** Create a User document with a different UID.
2. **Organization Hijacking:** Modifying organization subscriptions without paid level approvals.
3. **Privilege Escalation:** Elevating standard account permissions to Master/Admin.
4. **Ghost Field Pollution:** Appending unmapped values to campaigns or leads.
5. **Campaign Budget Poisoning:** Setting negative budget values or non-numeric assets.
6. **Orphaned Campaigns:** Pinning campaign document IDs linked to invalid organizations or external projects.
7. **Social Account Hijacking:** Forcing linked social media channels to arbitrary platforms.
8. **Anode Lead Poisoning:** Modifying scored conversion values directly from client ports.
9. **Agent Task Shortcircuiting:** Approving and marking active AI agents completed bypassing payment checks.
10. **System Parameter Rewriting:** Overwriting server-managed timestamps (`createdAt`, `updatedAt`).
11. **PII Scraping:** Unauthenticated reading of personal email or contact numbers in the leads collection.
12. **Denial of Wallet:** Injecting 5MB payloads into description or string properties.

## 3. Test Runner Definition
We run tests simulating unauthorized cross-account read or updates using programmatic test configurations ensuring complete `PERMISSION_DENIED` blocks are triggered on security margins.
