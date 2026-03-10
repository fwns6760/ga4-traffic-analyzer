# GA4 Traffic Analyzer

This repository is for a GA4-like traffic drop analysis app.

Always use repo-local skills for GA-related analysis tasks.

Rules
- Use ga4-traffic-drop-diagnosis for traffic drop analysis.
- Use ga4-weekly-summary for weekly GA4 summaries.
- Keep secrets in environment variables only.
- Do not output personal data or search queries.
- Prefer reproducible logic in scripts.
- Keep the UI GA4-like, but optimize for maintainability.
- Keep the data layer, diagnosis logic, and UI layer separated.
- Support manual execution first. Keep the structure ready for future scheduled jobs.

Traffic drop definition
- Scope: all traffic
- Metrics: sessions, users, conversions, CVR
- Comparisons: day over day, week over week, year over year
- Threshold: 50 percent or more decline

Analysis dimensions
- landing page
- source / medium
- device
- country
- new / returning
- campaign
- default channel group
- content group

Output requirements
- cause hypotheses
- dropped URL list
- priority
- next checks
- markdown output
- slack-ready text
- csv export
