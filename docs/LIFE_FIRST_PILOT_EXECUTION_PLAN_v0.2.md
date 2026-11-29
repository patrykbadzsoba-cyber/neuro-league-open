# NEURAL LINK — LIFE FIRST
## Pilot execution plan and ethics-readiness gate v0.2

**Status:** preparation in progress — NOT APPROVED, NOT RECRUITING, NO PARTICIPANT DATA COLLECTION  
**Date:** 29 November 2026  
**Repository:** patrykbadzsoba-cyber/neuro-league-open  
**Working branch:** life-first-study-preparation

## 1. Purpose

Move the LIFE FIRST concept from a discussion document toward a real, independently reviewable feasibility pilot. The study asks whether a brief, autonomy-supportive AI assistant that combines supportive conversation with practical task organisation can improve short-term well-being and reduce perceived daily task burden compared with access to the same self-help material without conversational AI.

This is a feasibility study, not a clinical trial, treatment, diagnostic service, or proof that AI improves happiness.

## 2. Non-negotiable launch gate

No recruitment, intervention, or collection of participant data begins until all of the following are documented:

1. A qualified academic co-investigator / institutional host accepts scientific responsibility.
2. The responsible institution identifies the competent ethics committee and obtains its advice or approval as required by that committee and the study design.
3. The institution confirms the data controller, GDPR legal basis, Article 9 condition if health data are processed, retention schedule, processors, international transfer safeguards, and whether a DPIA is required.
4. The protocol, participant information sheet, consent form, recruitment copy, questionnaires, AI behaviour specification, and incident/withdrawal procedures are reviewed.
5. The AI provider and hosting configuration are approved for the intended data. No participant health details or identifiable information may be sent to an unapproved model provider.
6. The public-facing study page clearly states the responsible institution, investigator, contact details, ethics status, data handling, risks, and withdrawal route.

**Current status:** none of these approvals or institutional responsibilities is being claimed. The project is not recruiting.

## 3. Most appropriate first academic route

The University of Hamburg is a plausible first contact because its Human-Computer Interaction research describes human-centred studies, user studies, experimental evaluations, virtual agents, and human–technology interaction.

Potential first contact:
- Prof. Dr. Frank Steinicke, Human-Computer Interaction, Department of Informatics, University of Hamburg
- Public institutional email: frank.steinicke@uni-hamburg.de
- Research fit: human–computer interaction, virtual agents, interaction design, experimental evaluation.

Potential psychology/ethics route:
- Local Ethics Committee, Faculty of Psychology and Human Movement Science, University of Hamburg
- Public contact: ethikkommission.pb@uni-hamburg.de
- The committee states that applications must be submitted by researchers responsible for a project at that faculty; a faculty member is therefore needed as applicant/co-applicant.
- The committee's published FAQ gives indicative review times of approximately 3–4 weeks for short proposals and 4–6 weeks for full proposals; these are not guarantees.

The University of Hamburg's general research-ethics guidance recommends contacting an ethics committee in advance for research involving people or personal data.

These are prospective contacts only. No partnership or endorsement exists unless confirmed in writing.

## 4. Proposed study design for academic review

### Design

A two-arm, parallel-group, randomized feasibility pilot.

- Target: 24 adult participants (12 per arm) as a planning estimate only.
- Duration: 14 days of intervention.
- Measurement points: baseline (Day 0), end of intervention (Day 14), optional follow-up (Day 28).
- Population: adults aged 18 or older, able to understand the participant information and consent material in the study language.
- First pilot excludes minors and does not recruit clinical populations or people specifically because they are in crisis.
- No claim of statistical power for efficacy. An academic investigator must review and justify sample size and analysis before submission.

### Arm A — LIFE FIRST assistant

Participants receive:
- short, optional daily check-ins;
- supportive, non-directive language;
- user-selected goals;
- autonomy-supportive planning;
- optional breakdown of routine tasks into manageable steps;
- positive-psychology activities selected by the participant (e.g. noticing positive experiences, strengths, gratitude, meaning, and prosocial action);
- reminders that can be disabled at any time.

The assistant must not:
- claim to feel emotions or love the participant;
- pressure users to continue a conversation;
- induce guilt, fear of abandonment, or exclusivity;
- encourage withdrawal from human relationships;
- make medical, legal, or financial decisions;
- present itself as therapy or emergency support;
- execute external actions without explicit authorisation.

### Arm B — comparison

Participants receive the same core educational material and self-guided worksheets without an interactive AI conversation. Ordinary support and services remain available to both groups.

### Primary feasibility outcomes

- recruitment and retention rates;
- completion of baseline and Day 14 measures;
- intervention adherence;
- technical reliability;
- participant-rated usability and acceptability;
- adverse events and withdrawals.

### Exploratory outcomes

- change in well-being;
- perceived daily task burden;
- perceived autonomy, competence, and relatedness;
- time spent on routine tasks;
- time participants report as recovered for personally meaningful activities;
- perceived social connectedness.

No efficacy claim will be made from a small feasibility sample.

## 5. Measurement plan

Candidate measures, subject to investigator review and permissions:

- WHO-5 Well-Being Index: official instrument measures mental well-being over the previous two weeks. The WHO provides Polish and German language versions. WHO publication is under CC BY-NC-SA 3.0 IGO; retain attribution, do not use the WHO logo, and do not imply WHO endorsement.
- A validated measure of basic psychological need satisfaction (autonomy, competence, relatedness), using a suitable language version and its licence.
- A short task-burden and usability questionnaire. Any newly written items must be labelled project-developed and not described as validated.
- Minimal usage telemetry limited to events needed to evaluate feasibility; no raw conversation transcript by default.

The WHO-5 is a mental well-being measure. Its responses may constitute or reveal health-related data. The host institution and data protection officer must determine the lawful basis and special-category condition before collection. Do not assume that calling data anonymous makes it anonymous.

## 6. Data protection architecture

Default to data minimisation:

- no names, phone numbers, postal addresses, identity documents, precise location, or contact lists;
- no collection of raw voice recordings;
- no advertising trackers or behavioural profiling;
- no public display of individual responses;
- no storage of full AI conversations unless separately justified, disclosed, approved, and necessary;
- separate study codes from any contact list used for follow-up;
- restricted access, encryption in transit and at rest, documented retention and deletion;
- publish only aggregate, disclosure-checked results.

A random participant code does not automatically make data anonymous. The responsible institution must assess whether the dataset is personal or pseudonymous data and document the appropriate GDPR basis. A DPIA screening must be completed by the data controller.

No participant data should be collected in the current static GitHub Pages site. The current project repository is not yet an approved research data platform.

## 7. Participant protection

The participant information and consent materials must state:
- the purpose, duration, and experimental nature of the study;
- allocation to either group;
- what the AI can and cannot do;
- foreseeable discomforts and risks;
- that participation is voluntary and can be stopped without penalty;
- what happens to data after withdrawal, including limits after irreversible anonymisation or publication;
- what support is and is not provided;
- who is responsible and how to contact the investigator and data protection contact;
- whether any payment exists (none is planned at this stage).

A participant who experiences distress can stop immediately. The assistant should provide a neutral signpost to appropriate human support, not attempt diagnosis or treatment. A safety incident triggers suspension and review.

## 8. Required documents before ethics submission

- final scientific protocol;
- investigator and institutional responsibility statement;
- participant information sheet;
- consent form;
- recruitment notice;
- exact questionnaires and interview guide;
- AI prompt and behaviour specification;
- data-flow diagram and processing register;
- data retention and deletion schedule;
- processor and hosting review;
- risk assessment and incident response;
- statistical analysis plan;
- accessible-language versions of all participant materials.

## 9. Execution sequence

| Gate | Action | Completion evidence |
|---|---|---|
| G0 | Academic partner inquiry | Written response / named contact |
| G1 | Co-investigator and host | Written acceptance of responsibility |
| G2 | Protocol and materials review | Versioned final protocol |
| G3 | Ethics and data-protection review | Written decision/advice and documented GDPR plan |
| G4 | Build and test the study platform | Technical test report; no live participant data |
| G5 | Pre-register protocol and analysis | Public timestamped registration, e.g. OSF |
| G6 | Recruit and consent | Approved recruitment channel and documented consent |
| G7 | Run 14-day pilot | Dated study log and incident register |
| G8 | Analyse and report | Reproducible aggregate report, limitations and adverse findings |

No gate is considered complete without evidence.

## 10. Current blockers

1. No academic co-investigator or institutional host has accepted responsibility.
2. No ethics review has been requested or granted.
3. No data controller or GDPR legal basis has been assigned.
4. No approved research data platform or AI processor has been selected.
5. No participant recruitment has started.
6. No participant data or experimental results exist.

## 11. Definition of “experiment conducted”

The experiment may be described as conducted only after:
- approvals and governance gates are satisfied;
- participants have been recruited and consented;
- the intervention and comparison condition have actually been delivered;
- outcomes have been collected according to the protocol;
- deviations, withdrawals, and adverse events have been recorded;
- analysis has been completed;
- a report states sample size, missingness, methods, results, uncertainty, and limitations.

A prototype, a self-test, a simulated dataset, or a public discussion is not a human-participant experiment.

## 12. References

- University of Hamburg, Research Ethics: https://www.uni-hamburg.de/forschung/wissenschaftliche-integritaet/forschungsethik.html
- University of Hamburg, Local Ethics Committee, Faculty of Psychology and Human Movement Science: https://www.pb.uni-hamburg.de/ueber-die-fakultaet/institutsgremien/lokale-ethikkommission.html
- University of Hamburg, HCI research: https://www.inf.uni-hamburg.de/en/inst/ab/hci/research.html
- University of Hamburg, Prof. Frank Steinicke: https://www.inf.uni-hamburg.de/en/inst/ab/hci/people/steinicke.html
- WHO-5 official publication and language versions: https://www.who.int/publications/m/item/WHO-UCN-MSD-MHE-2024.01
- German Psychological Society, Professional Ethical Guidelines: https://www.dgps.de/en/about-dgps/tasks-and-goals/professional-ethical-guidelines
- EU Commission, informed consent in RCT data collection: https://ec.europa.eu/regional_policy/policy/evaluations/experimentation/how-to-design/step-7/informed-consent_en

---

**Public status:** preparation only. No ethics approval, institutional partnership, recruitment, intervention, or participant results are claimed.
