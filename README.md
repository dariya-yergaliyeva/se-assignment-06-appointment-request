# Tutor Appointment Request — Assignment #06 (code-based implementation)

A student requests a 30-minute consultation slot with a tutor. Fictional data only.

## Rules (feature contract)
| Field | Rule | Error message |
|---|---|---|
| Name | required, 2–50 chars after trimming | Name must be 2-50 characters |
| Email | valid format, max 100 chars, compared case-insensitively | Invalid email address |
| Date | YYYY-MM-DD, weekday, from today up to +30 days | Invalid date / weekdays / past / within 30 days |
| Time | one of 09:00, 09:30 … 16:30 | Please choose a valid time slot |
| Reason | optional, max 200 chars | Reason must be at most 200 characters |
| Slot | date+time not already booked | This slot is already taken |
| Limit | max 2 requests per email | Maximum 2 active requests per email |

Output on success: `Request APT-0001 confirmed for <name> on <date> at <time>.`

## Structure
```
index.html          page + form
src/validation.js   input validation (pure functions)
src/logic.js        business rules + storage adapter
src/ui.js           DOM output only (textContent, no innerHTML)
tests/              common suite (TC01–TC10) + regression tests
baseline-v1/        preserved first (AI-generated) version before review
evidence/           test runs, scan output, screenshots
```

## Run
- App: open `index.html` in any modern browser (no build, no server, no dependencies).
- Tests: Node.js 18+ → `npm test` (or `node --test tests/*.test.js`).
- Time-zone check: `TZ=America/New_York npm test`.

## Environment
Node.js 22, Google Chrome (headless via Playwright for screenshots), jsdom 24 (test tool only).
