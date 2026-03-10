---
name: ga4-traffic-drop-diagnosis
description: Diagnose GA4 traffic drops. Use when the user asks why traffic, sessions, users, conversions, or CVR decreased, or asks to analyze landing pages, source and medium, device, country, new and returning users, campaigns, default channel group, content group, page paths, article groups, or directories.
---

# GA4 traffic drop diagnosis

Use this skill when the task is to explain a traffic drop, identify the largest contributing segments, and produce actionable next checks.

## Objective

Identify likely causes of a GA4 traffic drop using all required comparison windows:
- day over day
- week over week
- year over year

## Traffic drop rule

Treat a target as a traffic drop candidate when the decline is 50 percent or more in at least one comparison window.

## Metrics

Always consider:
- sessions
- users
- conversions
- CVR

## Dimensions

Always check:
- landing page
- source / medium
- device
- country
- new / returning
- campaign
- default channel group
- content group

## Granularity

Support all:
- page path
- article group
- directory

## Output

Return:
1. short diagnosis summary
2. top dropped URLs
3. likely cause hypotheses, max 3
4. priority as High, Medium, or Low
5. next checks for the human operator
6. markdown and slack-ready text if requested

## Implementation notes

- Prefer reproducible logic in scripts.
- Do not expose personal data or search queries.
- If the data is too small, lower the priority instead of overstating certainty.
