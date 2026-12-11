# CampusFix — Research and decision record
Date: 2026-12-11 (Asia/Bangkok) | Team Warriors | KBU Hackathon 2026
Status: product direction approved by PO; technical details in project-spec are proposed for implementation review. No implementation authorization implied.

## 1. Challenge and constraints
**Life at KBU:** Create something for students, teachers, staff or the wider community that improves life at KBU. The event requires original challenge-specific implementation after kickoff, a working prototype, public repository and final pitch deck. AI tools are allowed. Organizer laptop is mandatory for pitching. Printed rubric: idea/innovation 30, pitch 30, implementation 20, UX/UI 20. Guide overview says 17:00 submission; tentative schedule says 17:30–18:00. Use 17:00 as internal hard deadline until organizer confirms. Verify submission window early. Pitch target 5 min + 2 min Q&A. Generic pre-event scaffold eligibility must be confirmed with organizers; do not copy prior training implementation.

## 2. Local evidence (REPORTED, not survey or official policy)
Source: PO firsthand account in research conversation on 2026-12-11. No names, real complaint details, personal room numbers or contact data are recorded here.

| ID | Reported observation | Implication |
|---|---|---|
| RF-01 | KBU Smart is used mainly for schedules/results; maintenance reporting opens a Google Form and reporter cannot see progress. | Persistent reports with visible lifecycle. |
| RF-02 | Dormitory electrical appliances, power, fans, AC and furniture issues are raised through LINE or in person. | Structured dormitory reporting. |
| RF-03 | Previously reported repairs may remain unresolved; follow-up is difficult. | Owner-confirmed resolution and staff response. |
| RF-04 | No known dedicated channel for teacher-related feedback in the informant's experience. | Constructive academic feedback with confidential individual complaints. |
| RF-05 | Teachers, offices and staff rely on LINE groups to communicate announcements. | Targeted announcements by trusted roles. |
| RF-06 | Different topics are mixed together in group chats. | General feed plus role/service-specific relevant feed. |
| RF-07 | Routing and progress visibility are difficult under fragmented channels. | Explicit category-to-responsibility mapping. |

Do not claim every KBU student experiences these problems, that no official channel exists, that staff agreed to participate, or that CampusFix is officially adopted. RF-07 is a synthesis of the PO account, not an independently measured observation. KBU Smart is contextual baseline only; do not spend more time on a competitor audit today.

## 3. External reference research
Verified reference pages on 2026-12-11:
- FixMyStreet staff guide: https://fixmystreet.org/running/staff/ — category routing, moderation permissions, possible duplicate suggestions. Adapt routing; duplicate detection deferred. Not an original invention by itself.
- Discourse moderation guide: https://meta.discourse.org/t/discourse-moderation-guide-part-3-managing-content/406266 — flagging and review queues. Adapt human review; no automatic removal based solely on flag count.
- Georgetown course evaluation process: https://oads.georgetown.edu/course-evaluations/process/ — anonymous feedback and controlled recipients. CampusFix is NOT an official course evaluation system; protect individual complaints rather than amplify them publicly.
- University of Michigan teaching evaluations: https://ro.umich.edu/faculty-staff/teaching-evaluations/students — confidentiality and restricted timing of feedback access. Supports treating academic complaints differently from maintenance reports.
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security — authorization at DB boundary; user-editable metadata is not a trustworthy role source.
- Supabase column security: https://supabase.com/docs/guides/database/postgres/column-level-security — row access alone does not hide sensitive columns; explicitly project safe feed fields.

Prior discussion considered Thammasat, Kasetsart, Traffy Fondue and KBU Smart. These are contextual references, not additional verified feature claims in this record. No broad market novelty or quantitative impact claim is made.

## 4. Synthesis
Problem: Fragmented campus reporting and communications make it difficult to reach responsible people, discover relevant information and track issue resolution.
Primary users: KBU students (including dorm residents); teachers, staff and university offices as participants and responders. Guests can read public posts only.
Current workflow: LINE/in-person requests or forms, scattered announcements, manual follow-up.
Proposed solution: a campus-specific social newsfeed combining categorized issue reports, optional anonymity with visible role, deterministic targeted feeds, Star support, staff responses, owner-confirmed resolution, trusted announcements and human moderation.
Differentiation: combine a familiar social interface with clear service routing and a closed issue lifecycle. This is a campus-specific combination, not a claim that no comparable product exists.
Value proposition: The right issue reaches the right people, and the campus community can see meaningful progress.
Working tagline (proposed copy): Your Voice. Our Campus. Better Together.

## 5. Product decision record
PO selected CampusFix and agreed to the preceding product proposal in chat on 2026-12-11; retained technical stack. Broad decisions below reflect that approval; granular schema, permission matrix, exact limits and timing remain technical proposals to review before implementation.

| ID | Decision |
|---|---|
| PD-01 | Campus-specific social platform, not generic complaint form or general social network. |
| PD-02 | Four roles: student, teacher, staff, office; guest public read only. Trusted privileged roles provisioned, not self-granted. Moderator is independent permission. |
| PD-03 | Two post types: issue and announcement; issue groups Dormitory and University with subcategories. |
| PD-04 | Home Feed, Relevant Feed, My Posts; deterministic role/category routing. |
| PD-05 | Normal and anonymous issues; anonymous public author role visible, personal identity hidden. |
| PD-06 | One reversible Star per account/issue, expressing support not proof of accuracy or urgency. |
| PD-07 | Owner resolves/reopens; responsible staff can acknowledge via In Progress and respond. |
| PD-08 | Trusted teacher/staff/office announcements with audience targeting. |
| PD-09 | Hybrid moderation: structured forms, flag queue, restricted sensitive feedback; no public named-person allegations or popularity ranking of private complaints. |
| PD-10 | Post-level staff response instead of messenger; no general comments, AI moderation, realtime chat or external integration in MVP. |
| PD-11 | P0 core coverage, P1 completion, P2 deferral; Three-Pass delivery; existing stack unchanged. |

## 6. Validation and limitations
Open questions: exact KBU department responsibilities, official complaint procedures, real adoption, access to university role verification, actual frequency and resolution times. Optional quick validation: ask a student, teacher and staff member how they report/receive issues, what information they need, whether progress is available and what privacy concerns they have; record only actual responses with consent, no identifying details. Do not delay core design on a large survey.

Demo uses synthetic accounts/posts and clearly marked sample service routes; no real teacher allegations or resident room identifiers. Public prototype link is not authorization for unrestricted real-world use. Production readiness would require official role/enrollment verification, responsible department mapping, privacy review, safe handling of sensitive cases, abuse prevention, moderation staffing, retention and escalation process. For immediate danger, instruct users to seek existing emergency/official channels; app is not an emergency service.

## 7. Rubric and pitch evidence
- Idea/innovation (30): firsthand evidence, existing workflow contrast, distinctive integrated solution, expected benefit (not measured impact).
- Pitch (30): problem -> users -> solution -> live demo -> benefit -> limitations. Clear narrative and timed rehearsal.
- Implementation (20): actual persisted golden path, correct permissions, targeted tests, deployment smoke; disclose any simulated pieces.
- UX/UI (20): social feed with clear roles/categories/status, intuitive actions, feedback states, keyboard and mobile accessibility.
- Future metrics (not measured): proportion of reports routed correctly, time to first acknowledgment, time to owner-confirmed resolution, repeat issues, user satisfaction.
