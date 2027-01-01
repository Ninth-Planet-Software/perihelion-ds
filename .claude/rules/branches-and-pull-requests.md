# Branches and pull requests

`develop` is the default branch, for day-to-day work. `main` holds released code only. To carry out these steps, use the `branch-and-pr` skill.

## Scope

- **One piece of work, one pull request.** Keep the code, tests, docs and small follow-ups together.
- **Use the pull request that's already open.** While one from the current work is open, commit small changes to its branch, even if they aren't strictly related. Start a new branch only when none is open, or for substantial, separate work.
- **Docs go with the change they describe**, never in a separate or follow-up pull request. Update everything the change makes out of date: `docs/`, `README.md`, `CLAUDE.md` and `.claude/`.

## Branches

- Branch from an up-to-date `develop`, never from `main`.
- Never commit or push directly to `develop` or `main`; changes reach them through pull requests.
- Name branches `<type>/<short-description>`, such as `feature/menu`, `fix/card-links`, `docs/custom-brand` or `ci/timeouts`.

## Pull requests

- Open them against `develop` (`gh pr create --base develop`). Never open a feature pull request against `main`.
- After one merges, pull `develop` and delete the local branch. Delete the remote branch only when asked.

## Releases

- A release is a pull request from `develop` into `main`, opened only when the user asks for a release.
- Before it, bump the version on a branch from `develop` (`pnpm version <patch|minor|major> --no-git-tag-version`, then commit) and merge that into `develop` like any other change.
