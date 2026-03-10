# Codex task

Implement a Google Analytics 4 traffic drop analysis app in this repository.

## Objective

Build a GA4-like UI/UX app that detects traffic drops and explains likely causes.

## Constraints

- Use Codex
- Use repo-local skills
- Start with GA4 only
- Manual execution first
- Keep the code ready for future scheduled execution
- Do not hardcode secrets
- Do not output personal data or search queries

## Scope

All traffic.

Metrics:
- sessions
- users
- conversions
- CVR

Comparisons:
- day over day
- week over week
- year over year

Traffic drop definition:
- 50 percent or more decline

## Required analysis dimensions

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

## Required outputs

- cause hypotheses
- dropped URL list
- priority
- next checks
- markdown output
- slack-ready text
- csv export

## UI requirements

Make the UI feel like GA4.

- top comparison controls
- summary cards for sessions, users, conversions, CVR
- visible anomaly cards
- dimension tabs
- dropped URL table
- cause hypothesis section
- priority section
- next checks section

## Architecture

Separate:
- data access layer
- diagnosis logic layer
- UI layer

## Deliverables

- MVP UI
- mock data boot support
- repo-local skills wired into the workflow
- setup instructions in README
