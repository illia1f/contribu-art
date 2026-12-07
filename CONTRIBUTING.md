# Contributing to Contribu-Art

## Setup

**Prerequisites:** Node.js 22+, [pnpm](https://pnpm.io/installation), and a GitHub OAuth App ([GITHUB_SETUP.md](./GITHUB_SETUP.md)).

```bash
# Fork and clone the repo, then:
pnpm install
cp .env.example .env.local # fill in values per GITHUB_SETUP.md
pnpm dev
```

## Workflow

1. Create a branch from `main`: `git checkout -b feat/short-name`
2. Make your changes and verify `pnpm build` passes.
3. Commit with [Conventional Commits](#commits) (or run `pnpm commit` for a guided prompt).
4. Push to your fork and open a pull request with a Conventional Commit title.

## Commits

Format: `<type>(<scope>): <description>` (lowercase, imperative, max 100 chars, no trailing period).

- **Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`
- **Scopes (optional):** `graph`, `auth`, `api`, `components`, `utils`, `config`

```text
feat(graph): add color picker for contribution cells
fix(auth): resolve OAuth token refresh issue
docs: update setup instructions
```

For breaking changes, add `!` after the type/scope and a `BREAKING CHANGE:` footer. Full spec: [conventionalcommits.org](https://www.conventionalcommits.org/).

## Scripts & Checks

| Command                  | Purpose                              |
| ------------------------ | ------------------------------------ |
| `pnpm dev`               | Start dev server                     |
| `pnpm build`             | Production build                     |
| `pnpm lint` / `lint:fix` | Run ESLint (check / auto-fix)        |
| `pnpm format`            | Format with Prettier                 |
| `pnpm type-check`        | TypeScript check (`tsc --noEmit`)    |
| `pnpm commit`            | Interactive Conventional Commit tool |

**Hooks & CI:** `pnpm install` sets up [Husky](https://typicode.github.io/husky/) automatically. On commit, `pre-commit` lints/formats staged files and runs `type-check`, and `commit-msg` validates the message. CI runs lint, build, and commitlint—don't use `--no-verify`.

## Questions

Open an issue if you get stuck or want to discuss a change first.
