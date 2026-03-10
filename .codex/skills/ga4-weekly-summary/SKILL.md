---
name: ga4-weekly-summary
description: Summarize weekly GA4 changes. Use when the user asks for a weekly traffic summary, top dropped URLs, biggest dimension changes, or a Slack-ready summary of GA4 performance.
---

# GA4 weekly summary

Use this skill when the task is to summarize the last week of GA4 performance and highlight the most important traffic drops.

## Objective

Create a concise weekly summary covering:
- overall movement
- biggest drops
- biggest segment shifts
- likely business impact

## Metrics

Always consider:
- sessions
- users
- conversions
- CVR

## Comparison windows

Use:
- week over week
- year over year when available

## Outputs

Return:
1. executive summary
2. top dropped URLs
3. biggest changing dimensions
4. priority
5. next checks
6. slack-ready text
7. markdown if requested

## Implementation notes

- Prefer reproducible logic in scripts.
- Do not expose personal data or search queries.
