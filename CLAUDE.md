# CLAUDE.md

Guidance for AI assistants working in this repository. See also [AGENTS.md](AGENTS.md) for additional cloud-agent-specific instructions.

---

## What is Remotion?

Remotion is a framework for making videos programmatically using React. Developers write React components that render frame-by-frame, and Remotion handles bundling, rendering (via headless Chromium + ffmpeg), and cloud deployment.

Current version: see `packages/core/src/version.ts` (currently `4.0.458`). The next version increments the patch number by 1.

---

## Repository structure

This is a Bun monorepo managed with [Turbo](https://turbo.build/). All packages live under `packages/`.

### Core packages

| Package | npm name | Purpose |
|---------|----------|---------|
| `packages/core` | `remotion` | React components (`<Composition>`, `<Sequence>`, `<Audio>`, `<Video>`, hooks like `useCurrentFrame`) |
| `packages/renderer` | `@remotion/renderer` | Node.js/Bun rendering engine using headless Chromium + ffmpeg |
| `packages/bundler` | `@remotion/bundler` | Rspack/Webpack bundling of compositions |
| `packages/cli` | `@remotion/cli` | `remotion` / `remotionb` / `remotiond` CLI binaries |
| `packages/player` | `@remotion/player` | Embeddable `<Player>` React component for websites |
| `packages/studio` | `@remotion/studio` | Remotion Studio React UI |
| `packages/studio-server` | `@remotion/studio-server` | Dev server backing Remotion Studio |
| `packages/studio-shared` | `@remotion/studio-shared` | Types shared between studio and studio-server |

### Cloud rendering packages

| Package | Purpose |
|---------|---------|
| `packages/lambda` | AWS Lambda rendering (`@remotion/lambda`) |
| `packages/lambda-client` | Client-side Lambda API (`@remotion/lambda-client`) |
| `packages/cloudrun` | Google Cloud Run rendering (`@remotion/cloudrun`) |
| `packages/serverless` | Shared serverless abstractions (`@remotion/serverless`) |
| `packages/streaming` | Streaming progress protocol (`@remotion/streaming`) |

### Media processing

| Package | Purpose |
|---------|---------|
| `packages/media-parser` | Pure JS media file parser (`@remotion/media-parser`) |
| `packages/webcodecs` | WebCodecs-based video encoding (`@remotion/webcodecs`) |
| `packages/compositor` | Rust-based native compositor (platform binaries in `compositor-*` packages) |
| `packages/media` | Media utilities (`@remotion/media`) |
| `packages/media-utils` | Audio/video analysis utilities (`@remotion/media-utils`) |
| `packages/convert` | Video format conversion tool (`@remotion/convert`) |

### Animation and visual effect packages

`@remotion/animation-utils`, `@remotion/animated-emoji`, `@remotion/effects`, `@remotion/gif`, `@remotion/lottie`, `@remotion/motion-blur`, `@remotion/noise`, `@remotion/paths`, `@remotion/rive`, `@remotion/shapes`, `@remotion/skia`, `@remotion/three`, `@remotion/transitions`, `@remotion/light-leaks`, `@remotion/starburst`, `@remotion/svg-3d-engine`, `@remotion/sfx`

### Integration and tooling packages

`@remotion/babel-loader`, `@remotion/enable-scss`, `@remotion/tailwind`, `@remotion/tailwind-v4`, `@remotion/fonts`, `@remotion/google-fonts`, `@remotion/preload`, `@remotion/captions`, `@remotion/layout-utils`, `@remotion/zod-types`, `@remotion/zod-types-v3`, `@remotion/mcp`, `@remotion/vercel`, `@remotion/install-whisper-cpp`, `@remotion/openai-whisper`, `@remotion/whisper-web`, `@remotion/elevenlabs`

### ESLint packages

`@remotion/eslint-config`, `@remotion/eslint-config-flat`, `@remotion/eslint-config-internal`, `@remotion/eslint-plugin`

### Test and example packages

| Package | Purpose |
|---------|---------|
| `packages/example` | Main dev testbed — all packages imported; source of truth for testing |
| `packages/player-example` | Testbed for `@remotion/player` (Next.js app) |
| `packages/it-tests` | Integration test suite |
| `packages/example-videos` | Sample video fixtures for tests |

### Documentation

`packages/docs` — Docusaurus site. MDX files live in `packages/docs/docs/`.

### Templates

Many `packages/template-*` directories contain starter templates (`create-video`).

---

## Development setup

```bash
# Install dependencies (requires Bun v1.3.3)
bun install

# Build all packages (must do this before running tests or Studio)
bun run build

# Rebuild incrementally as files change
bun run watch
```

Use `bunx` (not `npx`) to run package binaries throughout the repo.

---

## Common build commands

```bash
# Build everything
bun run build                         # = bunx turbo run make

# Build a single package
bunx turbo run make --filter='@remotion/player'

# Convenience watch aliases (from root package.json)
bun run watchcore          # watch remotion (core)
bun run watchplayer        # watch @remotion/player
bun run watchstudio        # watch @remotion/studio + studio-server
bun run watchcli           # watch @remotion/cli
bun run watchmediaparser   # watch @remotion/media-parser
bun run watchwebcodecs     # watch @remotion/webcodecs

# Clean build artifacts (keeps node_modules)
bun run clean

# Full clean including node_modules
bun run cleanall
```

---

## Key dev environments

### Remotion Studio (primary testbed)
```bash
cd packages/example
bun run dev                # starts at http://localhost:3000
```
All Remotion packages are imported here — use this to verify changes across the stack.

### Player testbed
```bash
cd packages/player-example
bun run dev
```

### Docs site
```bash
cd packages/docs
bun run start              # Docusaurus dev server
```

### Rendering test videos (from `packages/example`)
```bash
bunx remotion compositions                                  # list compositions
bunx remotion render <comp-id> --output ../../out/video.mp4
bunx remotion still <comp-id> --output ../../out/still.png
```

---

## Testing

```bash
# Run all lint + unit tests
bunx turbo run lint test

# Run tests in a single package
cd packages/renderer
bun test src

# Integration tests
bunx turbo run lint test --filter='@remotion/it-tests'

# Stylecheck (format + lint, what CI runs)
bun run stylecheck
```

---

## Before committing

1. Run `bun run build` from the repo root — verifies all packages build.
2. Run `bun run stylecheck` — verifies formatting and linting pass CI.
3. Include `bun.lock` if dependencies changed.

The pre-commit hook (`.githooks/pre-commit`) runs `bun pre-commit.ts` automatically, which formats and lints only the packages with changed files.

---

## Code conventions

### Language

- **TypeScript** (strict mode) for all application code.
- **Rust** for the native compositor (`packages/compositor`). Note: as of current development, new Rust code is not being added — only existing code is maintained while migrating to the new media stack (mediabunny).

### Formatting

- **Oxfmt** formats TypeScript source files (not Prettier). Run `bunx oxfmt src --write` in a package.
- **ESLint** (`eslint src`) for code style and error checking.
- VS Code: install the Oxc extension; it picks up `.vscode/settings.json` automatically.

### Naming conventions

- Variables and function parameters: `camelCase`
- Numeric values: **include units in the name** — e.g., `durationInFrames` not `duration`, `timeoutInMilliseconds` not `timeout`
- CLI flags: `hyphen-case` (e.g., `--output-file`)
- Forward-compatible APIs: use **objects** for function inputs/outputs so new properties can be added without breaking changes

### Option resolution order

When implementing a new option that can be set in multiple places, resolve in this order:
1. Directly passed to the Node.js API
2. Render UI in Remotion Studio
3. CLI flag
4. Config file
5. Default value

### TypeScript config

Root `tsconfig.json` uses project references. Each package has its own `tsconfig.json`. Strict mode is enabled (`noUnusedLocals`, `noUnusedParameters`, etc.).

### Backwards compatibility

Features must not break existing code on upgrade (unless landing in a major version).

---

## PR conventions

- Title format: `` `@remotion/package-name`: Short imperative description ``
- Example: `` `@remotion/player`: Add keyboard shortcut support ``
- For the core package: `` `remotion`: Fix interpolation edge case ``

---

## Known caveats

- **Build first**: Always run `bun run build` after `bun install` before running tests or starting Studio. Many packages depend on built artifacts from sibling packages.
- **Go version**: `@remotion/lambda-go` lint requires Go ≥ 1.23.0. The development VM ships Go 1.22.2, so its lint step will fail — this is expected and non-blocking.
- **OpenAI Whisper tests**: `@remotion/openai-whisper` tests require `OPENAI_API_KEY`. Without it, one test fails — expected and non-blocking.
- **Port 3000 conflict**: Studio sometimes reports "Already running on port 3000" if a previous instance is still bound. Verify with `curl http://localhost:3000` before assuming it failed.
- **Rust compositor**: Building the compositor requires Cargo. It is optional for TypeScript-only changes. Pre-built binaries are distributed as platform-specific packages (`compositor-linux-x64-gnu`, etc.).

---

## Architecture notes

### Rendering pipeline

1. User writes React compositions (TypeScript/JSX)
2. `@remotion/bundler` bundles them with Rspack/Webpack
3. `@remotion/renderer` opens headless Chromium, seeks to each frame, captures screenshots
4. ffmpeg stitches frames into video

### Studio architecture

- `@remotion/studio` — React frontend (editor UI, timeline, composition viewer)
- `@remotion/studio-server` — Express dev server serving the Studio and proxying renders
- `@remotion/bundler` — Rspack bundler with hot reload support

### Lambda architecture

`@remotion/lambda` orchestrates parallel rendering on AWS Lambda:
- Splits video into chunks
- Each Lambda renders a chunk
- Results merged into final video
- `@remotion/serverless` provides the shared abstraction layer

### Media parser

`@remotion/media-parser` is a pure-JavaScript media file parser (no native deps). `@remotion/webcodecs` uses it alongside the WebCodecs API for browser-native encoding.
