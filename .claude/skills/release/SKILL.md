---
name: release
description: Release a new version of ngx-sonner. Proposes the version and changelog from the commits since the last tag, and after approval publishes to npm through the release workflow, creates the GitHub release and replies to the resolved issues. Use it when asked to release, publish or prepare a new version of the library, or to finish a release that stopped halfway.
---

# Release ngx-sonner

The release is published by `.github/workflows/release.yml`, which reads the version from `libs/ngx-sonner/package.json`. Everything else is done here, with the `gh` session of the maintainer, who must be an admin because the release commit is pushed directly to the protected `master` branch.

A version published to npm can never be replaced. Do not push, run the workflow or post anything before the approval in step 3.

## 1. Check the state

```bash
git fetch origin --tags
git status --short
git log -1 --format=%H origin/master
git describe --tags --abbrev=0 origin/master
npm view ngx-sonner version
gh run list --workflow ci.yml --branch master --limit 1
```

- The working tree must be clean and CI must have passed on the last commit of `master`. Otherwise stop and report it.
- The last tag, the version in `libs/ngx-sonner/package.json` and the version on npm must match. If they do not, a previous release stopped halfway: find out which steps below were completed and continue from there.

## 2. Prepare the proposal

Read the commits since the last tag, including their bodies, and the pull requests and issues they refer to:

```bash
git log <last-tag>..origin/master --no-merges --format='%h %s%n%b'
gh pr view <number> --json title,body,closingIssuesReferences
```

**Version**, taking the highest that applies:

- major: a `!` after the type, a `BREAKING CHANGE` footer, or any change that can break consumers, such as a higher Angular peer dependency or a removed or renamed export, input or CSS variable.
- minor: `feat`.
- patch: `fix`, `perf` or `refactor`.
- If nothing affects the published package, there is nothing to release. Say so and stop.

Check the diff of `libs/ngx-sonner` as well, since a commit can be mislabeled.

**Changelog**, in English, following the format of `CHANGELOG.md`:

```markdown
## [X.Y.Z](https://github.com/tutkli/ngx-sonner/compare/<last-tag>...vX.Y.Z) (YYYY-MM-DD)

### ⚠ BREAKING CHANGES

### Features

### Bug Fixes
```

- Omit empty sections.
- Write one entry per change that a consumer notices, not one per commit, and link its issue or pull request.
- For each breaking change, say what to do to migrate.
- Leave out changes to the docs, tests, CI and tooling.

**Replies** for the issues resolved by this version. Keep them to one or two sentences: the version, and how to use the change if it is not obvious. Skip the issues that already have a reply about this version.

## 3. Ask for approval

Show the version with its reason, the full changelog entry and every reply with its issue number. Wait for an explicit approval of all of it, and repeat this step if anything changes.

## 4. Commit the version

On a `master` branch that is up to date with `origin/master`:

1. Set `version` in `libs/ngx-sonner/package.json`.
2. Add the approved entry at the top of `CHANGELOG.md`.
3. For a new major version, check that the Angular compatibility table of `README.md` and `libs/ngx-sonner/README.md` includes it.
4. Commit only those files as `chore(release): vX.Y.Z` and push to `master`.

## 5. Publish

```bash
gh workflow run release.yml --ref master
gh run list --workflow release.yml --limit 1
gh run watch <run-id> --exit-status
```

Check that the run belongs to the release commit. The workflow runs the tests, builds, publishes to npm and deploys the docs through `docs.yml`.

- If it fails before publishing, fix the cause on `master` and run it again with the same version.
- If only the docs deployment fails, rerun it with `gh run rerun <run-id> --failed`, or run `docs.yml` with `gh workflow run docs.yml --ref master`.
- If npm rejects the authentication, check the trusted publisher of the package on npmjs.com: user `tutkli`, repository `ngx-sonner`, workflow `release.yml`, no environment and `npm publish` allowed. Only the maintainer can change it.

npm can take a few minutes to make the version available. Do not continue until this returns it:

```bash
npm view ngx-sonner@X.Y.Z version
```

## 6. Create the GitHub release

Save the approved entry without its heading to a temporary file outside the repository, and use the hash of the release commit:

```bash
gh release create vX.Y.Z --target <commit> --title vX.Y.Z --notes-file <file>
git fetch origin --tags
```

## 7. Reply to the issues

Post the approved replies with `gh issue comment`, exactly as approved, and close the resolved issues that are still open.

Finish with a summary of what was published, with links to npm and the GitHub release, and anything left to do.
