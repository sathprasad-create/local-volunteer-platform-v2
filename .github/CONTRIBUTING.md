# Contributing – LVP v2 (IFQ636 A2)

## Branches
- `main` is protected: no direct pushes, no force pushes. All changes go through a pull request.
- One branch per Jira story: `LVPV-<key>-short-name` (e.g. `LVPV-12-shift-reminders`).
- Branch from the latest `main` (`git checkout main && git pull` first).

## Commits
- Start every commit message with the Jira key: `LVPV-12 Add reminder scheduler`.
- Small, focused commits. Commit as you go – don't batch a day's work into one commit.
- Never rewrite shared history (no force push, no squashing other people's commits).

## Pull requests
- Fill in the PR template, including the Jira key and how you tested it.
- Leave a self-review comment on your own PR before asking for review.
- At least one teammate approves before merging.
- Resolve every review conversation before merging.
- Merge with a **merge commit** (squash and rebase are disabled) so everyone's commits stay visible.
- Delete your branch after merging.

## Reviews
- Aim to review within 24 hours of being asked in the team channel.
- Check: it meets the story's acceptance criteria, tests pass, no secrets, code is readable.

## Tests
- Backend unit tests: Mocha + Chai + Sinon in `backend/test/`. Run with `npm test` from `backend/`.
- Add tests for every new backend function: success, invalid input and error cases.
- Don't merge with failing tests.

## Merge conflicts
- Resolve locally or in GitHub's conflict editor, keeping both intents; run the tests again.
- Screenshot the conflict and the resolution and note it in the team channel – the report needs at least two documented merge conflicts.

## Secrets
- Never commit `.env`. Copy `backend/.env.example` to `backend/.env` and fill it in from the values shared in the team channel.