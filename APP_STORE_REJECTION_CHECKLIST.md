# App Store Rejection Checklist — Guidelines 5.1.1(i) / 5.1.2(i)

Apple rejected the iOS submission citing:

> The app appears to share the user's personal data with a third-party AI
> service but the app does not clearly explain what data is sent, identify
> who the data is sent to, and ask the user's permission before sharing the
> data.

## Audit summary

A full code audit of this repo and the backend (`Kielipankki-donatespeech-backend`)
found **no third-party AI service integration** anywhere — no OpenAI, Azure
Cognitive Services, Google, AWS, Whisper, on-device speech-recognition APIs,
etc. Audio is recorded locally and uploaded directly to the project's own
Azure Blob Storage via a SAS URL (`recorder-backend/app/routers/upload.py`).
The only metadata sent with a recording is `clientId` (random UUID),
`sessionId`, `recordingId`, `contentType`, `timestamp`, `duration`, and
`language`. A user-entered email, if any, stays device-local
(`src/utils/clientId.ts`) and is never transmitted.

So the rejection is almost certainly driven by **how the app and privacy
policy describe data use**, not by an actual AI API call:

- The live privacy policy (`jietnašiella.org/privacy/`) says recordings "may
  be shared with **research partners** for the purpose of language research
  and **language technology development**" — without naming who those
  partners are. To a reviewer, "language technology development" from voice
  donations reads as speech-recognition/AI model training, and "unnamed
  research partners" is exactly the missing "identify who it's sent to."
- The in-app Privacy Policy link was blank/dead in 6 of 10 locale files.
  **Correction:** of those, `fi` and `sv` are not actually reachable in the
  app at all — `SUPPORTED_LANGUAGES` in `LocalizationContext.tsx` only
  includes the 7 Sámi variants, with no OS-locale-detection path into `fi`/
  `sv`, so they're dead legacy files. The real-world impact was narrower:
  `sje`, `sju`, `smn`, `sms` (4 of the 7 actual selectable languages) had a
  blank link.
- Consent is a single generic "Accept" button covering the whole Terms
  screen; there's no separate, explicit permission step naming the specific
  data use.

**Update — confirmed with Sjur (product owner) 2026-08-24:** recordings are
stored on Azure and accessible only to UiT employees within the Divvun
group. No external party has access today; future sharing is possible but
bounded to "other research and development organisations working for the
best of the Sámi language communities, and only after careful consideration
in each case." Divvun does use donated recordings for machine-learning-based
speech technology (e.g. ASR) — but explicitly **not** to train LLMs, and
never via a third-party AI service/company. The existing in-app/policy text
is a template vetted and approved by a Norwegian research-ethics committee,
so wording changes should go back to Sjur/Børre (and likely the committee)
for sign-off rather than being published unilaterally.

---

## Checklist

### 0. Confirm the facts (blocks everything else) — ✅ done

- [x] **Confirmed with the research/backend team** (Sjur, 2026-08-24): no
      third-party AI service is used; recordings are used in-house by
      Divvun for ML-based speech technology, not LLM training. See update
      above.

### 1. Reply to Apple

- [ ] Reply in the App Store Connect Resolution Center confirming the app
      does not send user data to a third-party AI service — but be precise:
      donated recordings _are_ used for machine-learning-based speech
      technology (in-house, by Divvun), just not sent to any third-party AI
      company or used to train LLMs. Add the same confirmation to the "App
      Review Information" notes field.
- [ ] Hold off on sending this reply until items 2–4 below are live, so the
      app and policy back up the claim if Apple checks.

### 2. Fix the privacy policy content

- [ ] Replace "research partners" with the named recipient: UiT / Divvun
      (currently the only party with access).
- [ ] State explicitly that recordings are used for Sámi language research
      and to develop language technology, including ML-based speech
      technology (e.g. ASR) — and explicitly that this does **not** include
      training general-purpose AI/LLMs and is **not** shared with any
      third-party AI service.
- [ ] Replace the open-ended "may be shared with research partners" future-
      sharing language with Sjur's bounded wording: "might be shared with
      other research and development organisations working for the best of
      the Sámi language communities, and only after careful consideration
      in each case."
- [ ] Get sign-off from Sjur/Børre (and the research-ethics committee, if
      required) before publishing — this text was previously
      committee-approved, so treat this as an amendment, not a rewrite.
- [ ] This content lives on the external site (`jietnašiella.org`), not in
      this repo — coordinate with whoever maintains that site.

### 3. Add explicit, specific consent — ✅ done (pending translations)

Revised twice from the first pass (an always-visible fixed notice + a
one-time onboarding checkbox). Re-reading Apple's actual rejection text,
their ask splits into two distinct things, and the final design addresses
each separately:

- **Clear disclosure** (5.1.1(i)) — the onboarding Terms accordion
  (`TermsContent.tsx`) was restructured so every fact from the old wall-of-
  text notice has its own clearly titled item, with nothing stated twice:
  **"How your recording is used"** (recipient UiT/Divvun, ML-speech-tech
  purpose, explicit not-for-LLM-training/not-shared-with-third-party-AI
  carve-out), **"Sharing with other organisations"** (the bounded future-
  sharing wording), **"How to delete your data"** (previously buried at the
  end of the wall of text, now its own section). Dropped "Terms of use" and
  "Who?" entirely — both fully subsumed by the new items and were restating
  the same facts more vaguely (see the redundancy audit this branch did).
  The old always-visible `TermsDataUseNotice.tsx` was removed — Apple's
  rejection never actually required the disclosure to be non-collapsible;
  that was our own defensive inference, and it's superseded by the point
  below anyway. The onboarding checkbox (`TermsAcceptSection.tsx`,
  `TermsAcceptBody` string) stays as a general acknowledgment, and
  `TermsPage.tsx` still records `termsAcceptedAt`.
- **Explicit permission at the point of the actual action** (5.1.2(i)) —
  this is the requirement a one-time onboarding checkbox doesn't satisfy on
  its own, per Apple's guidance: consent needs to be tied to the actual
  data-sharing action, not a generic blanket opt-in before the user has any
  context. Since this app's core function _is_ the data-sharing action
  (there's no separate "AI feature" to gate the way a summarize/generate
  button would be), the natural "point of first use" is the first tap of
  **Start** before a recording begins. Added `RecordingConsentModal.tsx`,
  triggered from `ScheduleStartPage.tsx`'s `handleStart`: names the specific
  data (recording + duration/timestamp/language), the recipient (UiT/
  Divvun), the ML-speech-tech purpose and AI/third-party carve-out, with
  Allow/Not now. Fires once (`recordingConsentGiven` in localStorage) since
  every recording has the same recipient and purpose — not re-asked on
  later recordings. Declining returns to Themes; nothing is sent.
  Verified in-browser end to end, including that it does not re-fire on a
  second recording.
- [ ] `TermsAcceptBody` is a verbatim copy of the Finnish text in `sms.ftl`
      (translation bug, not blank) — worth fixing whenever the Sámi
      translation pass happens (see item 4).
- [ ] New keys needing translation into the 7 real Sámi locales (currently
      only in `en.ftl`/`nb.ftl` as master drafts): `TermsSharingTitle`,
      `TermsSharingBody`, `TermsDeletionTitle`, `TermsDeletionBody`,
      `RecordingConsentTitle`, `RecordingConsentBody`,
      `RecordingConsentAllow`, `RecordingConsentDecline`.
- [ ] `TermsGeneralTitle`/`Body`/`Link`/`Url` and `TermsOwnershipTitle`/
      `Body1` are now unused in every locale (not just en/nb) — the
      component no longer references them. Harmless to leave, but worth
      deleting during the translation cleanup pass to avoid confusing
      future translators with dead keys.

### 4. Fix broken/missing legal content in the app (in progress)

- [x] `PrivacyPolicyUrl` was blank in `fi`, `sje`, `sju`, `smn`, `sms`, `sv`
      and pointed at a **dead 404** in `nb` (`/privacy-policy` instead of
      `/nb/privacy/`). Fixed: localized pages used where the site has one
      (`fi`, `nb`, `sv`), English fallback (`/privacy/`) used where it
      doesn't (`se`, `sma`, `smj`, `sje`, `sju`, `smn`, `sms`).
- [x] `TermsRightsBody` rewritten in `nb.ftl`/`en.ftl` to name UiT/Divvun
      explicitly, disclose the ML-based speech-technology use, and state
      it's not used for LLM training or sent to any third-party AI
      service. (Verified it parses as a single Fluent message — an earlier
      draft with a blank-line paragraph break silently dropped the second
      half, see finding below.) Since split further into `TermsSharingBody`
      and `TermsDeletionBody` (see item 3) so each fact has its own
      section. **Needs Sjur/Børre review** before treating as final, and
      still needs translating into the other supported locales.
- [ ] **Important scoping correction:** a full parse check of every locale
      file found that a _blank_ Fluent value (`Key = ` with nothing after)
      isn't just an empty string — it's invalid syntax, so Fluent drops the
      message entirely. The app's own fallback chain
      (`[currentLanguage, "se"]` in `LocalizationContext.tsx`) then silently
      substitutes Northern Sámi (`se`) text instead. So this is **not** a
      blank-screen bug for the 7 real languages — it's a **silently wrong
      language** bug, and it's much bigger than the few fields checked
      earlier: `sje`, `sju`, `sma`, `smn`, `sms` each have 15–50+ blank
      keys (only `se` and `smj` are fully translated), including
      `TermsRightsBody` and `TermsGeneralBody` — i.e. South Sámi, Pite
      Sámi, Ume Sámi, Inari Sámi, and Skolt Sámi users are currently reading
      the core consent/rights text in Northern Sámi, not their own
      language. Lower urgency for the Apple resubmission specifically
      (nothing renders blank), but worth a dedicated translation pass —
      needs Divvun's own translators, not something to attempt here. Run
      `node scripts/check-ftl-coverage.js` after any translation pass to
      confirm coverage (added this session).
- [ ] Once translations land, re-verify `TermsOwnershipBody1` and
      `TermsAdditionalContact`, which are among the blank keys above.
- [ ] Re-test the Terms screen and Settings → Privacy tab in **every**
      supported language (`se`, `sje`, `sju`, `sma`, `smj`, `smn`, `sms`)
      before resubmitting, tapping every link.

### 5. Housekeeping (unrelated to the rejection, but will block a clean submission)

- [x] Discarded an accidental local regeneration of
      `src-tauri/gen/apple/tauri-app_iOS/Info.plist` that reset
      `CFBundleVersion` from `71` back to `0.11.0` and dropped the explicit
      `UIDeviceFamily` key. The `71` build number is likely already used in
      App Store Connect; losing it would risk a build-number-conflict
      rejection on the next upload. `UIDeviceFamily` is harmless to lose
      since `TARGETED_DEVICE_FAMILY = "1,2"` in `project.pbxproj` makes
      Xcode re-populate it at archive time anyway.
- [ ] Before the next `tauri ios build`/`init`, diff
      `src-tauri/gen/apple/tauri-app_iOS/Info.plist` and bump
      `CFBundleVersion` by hand if it got reset again.

### 6. Resubmit

- [ ] Bump `CFBundleVersion` (build number) above the last submitted build.
- [ ] Submit the new build with the App Review Information notes from #1
      filled in.
