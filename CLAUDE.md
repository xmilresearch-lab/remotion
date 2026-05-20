# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**For the full project documentation and guidance, see [AGENTS.md](AGENTS.md).**

## Quick Reference

### Package manager and build tool

- **Bun v1.3.3** is the required package manager and test runner (`~/.bun/bin/bun`).
- **Turbo** orchestrates the monorepo build. Use `bunx turbo` (not `npx turbo`).

### Essential commands

```bash
bun install                          # Install all dependencies
bunx turbo run make                  # Build all packages
bunx turbo run make --filter='<pkg>' # Build one package only
bun run stylecheck                   # Lint + formatting (must pass before commit)
bun run build                        # Alias for bunx turbo run make
bun run clean                        # Remove build artifacts
```

### Before committing

1. `bun run build` — verify all packages compile.
2. `bun run stylecheck` — ensure CI passes (runs `oxfmt`/`prettier` + ESLint).
3. Include `bun.lock` when dependencies change.

### Key dev servers

| Service | Command | URL |
|---|---|---|
| Remotion Studio (main dev UI) | `cd packages/example && bun run dev` | http://localhost:3000 |
| Player testbed | `cd packages/player-example && bun run dev` | http://localhost:3000 |
| Docs site | `cd packages/docs && bun run start` | http://localhost:3000 |

## Monorepo Structure

```
remotion/
  packages/                  # All npm packages
    core/                    # `remotion` (main package)
    cli/                     # `@remotion/cli`
    player/                  # `@remotion/player`
    renderer/                # `@remotion/renderer`
    studio/                  # `@remotion/studio`
    studio-server/           # `@remotion/studio-server`
    lambda/                  # `@remotion/lambda`
    lambda-client/           # `@remotion/lambda-client`
    serverless/              # `@remotion/serverless`
    media-parser/            # `@remotion/media-parser`
    webcodecs/               # `@remotion/webcodecs`
    captions/                # `@remotion/captions`
    shapes/                  # `@remotion/shapes`
    three/                   # `@remotion/three`
    skia/                    # `@remotion/skia`
    transitions/             # `@remotion/transitions`
    animated-emoji/          # `@remotion/animated-emoji`
    fonts/                   # `@remotion/fonts`
    google-fonts/            # `@remotion/google-fonts`
    lottie/                  # `@remotion/lottie`
    gif/                     # `@remotion/gif`
    paths/                   # `@remotion/paths`
    noise/                   # `@remotion/noise`
    effects/                 # `@remotion/effects`
    preload/                 # `@remotion/preload`
    layout-utils/            # `@remotion/layout-utils`
    animation-utils/         # `@remotion/animation-utils`
    convert/                 # `@remotion/convert`
    sfx/                     # `@remotion/sfx`
    mcp/                     # `@remotion/mcp`
    docs/                    # Docusaurus documentation site
    example/                 # Dev testbed (Remotion Studio)
    it-tests/                # Integration tests
    create-video/            # `create-video` (scaffolding CLI)
    template-*/              # Starter templates
    compositor/              # Rust-based compositor
    compositor-*/            # Platform-specific compositor binaries
  .claude/
    commands/                # Custom Claude slash commands
    skills/                  # Claude Code skills
  .github/
    workflows/               # CI (push.yml, changelog.yml, claude.yml, …)
```

### Package naming convention

| Folder | npm package name |
|---|---|
| `packages/core` | `remotion` |
| `packages/create-video` | `create-video` |
| `packages/<anything-else>` | `@remotion/<folder-name>` |

## Current Version

The current Remotion version is in `packages/core/src/version.ts`. When releasing, increment the patch version by 1.

## Commit and PR Conventions

- **Commit format**: `` `@remotion/shapes`: Add heart shape `` (backtick-wrapped package name, then colon + message)
- **PR title format**: `` `@remotion/player`: Add new feature ``

## Documentation

New features and settings belong in `packages/docs/`.

- Add pages to sidebar: `packages/docs/sidebars.ts`.
- Do **not** add the `image:` frontmatter tag manually — run `cd packages/docs && bun render-cards.mjs` to generate it, then commit the generated image.
- Most package doc folders have a `TableOfContents.tsx` — add new pages there too.

## Known Caveats

- `@remotion/lambda-go` lint requires Go ≥ 1.23.0 (VM ships 1.22.2) — that package's lint will fail; this is expected and non-blocking.
- `@remotion/openai-whisper` tests require `OPENAI_API_KEY`; 1 test fails without it — expected and non-blocking.
- After `bun install`, always run `bun run build` before running tests or starting Studio — many packages depend on other packages' build outputs.
- The `prepare` script sets git hooks path to `.githooks`; the pre-commit hook runs `bun pre-commit.ts` for formatting.
- Studio sometimes reports "Already running on port 3000" if a previous instance is still bound — check with `curl http://localhost:3000` before assuming failure.

## Custom Slash Commands (`.claude/commands/`)

| Command | Purpose |
|---|---|
| `/add-bug` | File a bug report |
| `/checkout` | Checkout a branch |
| `/formatting` | Fix formatting issues |
| `/release` | Cut a new release |
| `/update-chrome-binaries-test-region` | Update Chrome binary test regions |
| `/update-stars` | Update star count |
| `/upgrade-caniuse` | Upgrade caniuse-lite |
| `/upgrade-mediabunny` | Upgrade mediabunny dependency |

## Claude Code Skills (`.claude/skills/`)

Skills available in this repo: `add-cli-option` · `add-expert` · `add-new-package` · `add-sfx` · `docs-demo` · `fix-dependabot` · `pr` · `pr-name` · `video-report` · `web-renderer-test` · `writing-docs`
