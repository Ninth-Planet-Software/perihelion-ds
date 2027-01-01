---
name: branch-and-pr
description: Commit work and get it into a pull request in this repo, reusing the open pull request when there is one. Use when the user asks to branch, commit, push, or open or update a pull request, or says one has merged.
argument-hint: '[title]'
---

# Branch and pull request

Follow `.claude/rules/branches-and-pull-requests.md`. Do only the steps the user asked for: "commit" alone doesn't mean push. Never merge a pull request unless asked.

## 1. Pick the branch

```bash
git status -sb
gh pr list --author @me --state open --json number,title,headRefName,baseRefName
```

- **A pull request from the current work is open:** switch to its branch and add to it. Don't create another.
- **None is open, and you're on an unmerged work branch:** stay on it.
- **Otherwise, or for substantial, separate work:** start from `develop`:

  ```bash
  git switch develop && git pull --ff-only && git switch -c <type>/<short-description>
  ```

Uncommitted changes normally move with you. If git refuses to switch, stop and ask; don't stash or discard them.

## 2. Finish the work

- Update any docs the change makes out of date, in this same branch.
- Run the checks CI runs. For docs-only changes, `pnpm format:check` is enough.

  ```bash
  pnpm format:check
  pnpm lint
  pnpm build && pnpm check-package
  pnpm build-storybook
  pnpm build-playground
  pnpm vitest run
  ```

- Fix failures before continuing. If one can't be fixed, tell the user.

## 3. Commit and push

- Stage files by name, and leave out anything unrelated or secret, such as `.claude/settings.local.json`.
- Write a short subject that says what changes, such as `Docs: override colour roles with one light-dark() rule`. Add a body if the reason isn't obvious.
- The pre-commit hook runs ESLint and Prettier. If it stops the commit, fix the cause; don't use `--no-verify`.
- Push with `git push -u origin <branch>`.

## 4. Open or update the pull request

- **Already open:** pushing updates it. Edit the title and description with `gh pr edit` if they no longer cover everything in it.
- **New:** run `gh pr create --base develop`, with the title the user gave or one that sums up the whole branch.

The description says what changed and why, any behaviour change for apps that use the package, and what was tested. Mention anything left untested.

Give the user the link, and report the state of `gh pr checks` as it is: passed, failed or still running.

## 5. After it merges

Confirm it with `gh pr view <number> --json state`, then:

```bash
git switch develop && git pull --ff-only && git branch -d <branch>
```

Leave the remote branch alone unless asked to delete it.

## Releases

Only when the user asks for one:

1. Bump the version on a branch from `develop` with `pnpm version <patch|minor|major> --no-git-tag-version`, and get that merged into `develop`.
2. Open the release with `gh pr create --base main --head develop`.

Merging it runs the release and site workflows. Keep the `develop` branch afterwards.
