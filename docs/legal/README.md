# Legal documents

The privacy policy below was approved on 2026-11-30 and is published on bop.global at `/privacy` (English) and `/privacy/ko` (Korean, the prevailing version). The pages render these Markdown files directly, so **editing a file here changes the live page** on the next deploy. When the policy changes, also bump `PRIVACY_POLICY_VERSION` in `src/lib/legal.ts` and the effective date.

They describe the pre-sign-up form, the database in Seoul, and Vercel hosting.

**Move from Firebase to Supabase (policy published 2026-12-20, effective 2026-12-27):**
- Before 2026-12-27, the live site keeps saving to Firestore. Don't deploy the Supabase code earlier.
- By 2027-01-03, delete the pre-sign-ups in Firestore. The policy promises this date.
- After that, remove the Google row from section 5.

| File | Notes |
|---|---|
| `privacy-policy.ko.md` | Korean (governing text under Korean law) |
| `privacy-policy.en.md` | English translation (main audience is visitors from abroad) |

Terms of service are **not drafted yet**. Google's branding form doesn't require them. Real terms depend on how the app works (meet-ups, user conduct, safety, payments), so write them alongside the app design.

## Fill in before publishing
- [X] Effective date
- [X] Registered address, business registration number, CEO name (footer)
- [X] Privacy officer's title (제12조 / section 12)
- [X] Vercel log retention period: 1 hour on the Hobby plan. **Update section 5 if the Vercel plan changes** (Pro keeps logs longer).
- [ ] Email provider row: add it to section 5 **at least 7 days before the first email is sent** (a change to the policy needs 7 days' notice)
- [X] At sign-up: moved into the account with consent; deleted if the person doesn't consent (제3조 4항 / section 3.4)
- [X] Korean version prevails (stated at the top of the English version)
- [ ] Unit number: Korean says 6011호, English says Unit 6001. Confirm which is correct.

## Questions for legal review
1. **Consent checkboxes on the form.** Today one checkbox says *"I'm 19 or older and happy to get launch emails from BoP."* Proposed replacement:
   - **[Required]** 개인정보 수집·이용 동의 / Consent to collection and use of personal information. Show the 4 items PIPA requires: what's collected, why, how long it's kept, and that the visitor can refuse (and what happens if they do).
   - **[Required]** I'm 19 or older.
   - **[Optional]** Receive BoP news and events by email (광고성 정보 수신 동의).
2. **Is the launch email itself advertising?** We've treated "tell me when BoP launches" as the purpose of collecting the data (covered by the required consent), and anything promotional as the optional consent. Please confirm.
3. **Overseas transfer (국외 이전).** Section 5 discloses Supabase, Google and Vercel as processors with overseas transfer, instead of asking for separate consent. Please confirm this is enough for the pre-sign-up stage.

## Retention: how "whichever comes first" will work
- Each pre-sign-up is stored under an ID made from a hash of the email address. When someone creates an account in the app, the app finds their pre-sign-up by email and deletes it (or moves it into the account).
- A scheduled clean-up job deletes any remaining pre-sign-ups **one year after the official launch date**.
- Deletion requests to tech@bop.global can already be handled in the admin console (editors → Sign-ups → Edit → Delete).

## Once approved
1. Add `/privacy` (English) and the Korean version to bop-web, link them in a site footer, and link the privacy policy from the consent checkboxes.
2. Google Auth Platform → Branding:
   - home page `https://bop.global`
   - privacy policy `https://bop.global/privacy`
   - add `bop.global` as an authorised domain (verify in Search Console with a TXT record in Cloudflare)
   - then **Verify branding**
