# Repository guide

## Commands

- Use pnpm: `pnpm install`, `pnpm dev`, and `pnpm build`. Build runs `tsc -b` before Vite; the React Compiler is enabled in `vite.config.ts`.
- `pnpm lint` checks the repository except bundled skills; `pnpm exec oxlint src` checks just the app.
- Run tests with `node --test test/protocols.test.mjs` (there is no test script). Tests import TypeScript directly, requiring Node with native type stripping; verified on Node 26.
- Run one test with `node --test --test-name-pattern='primary role' test/protocols.test.mjs`.
- `pnpm exec oxfmt --check src` checks formatting. The local OpenCode plugin lints `src` after edits and runs `oxfmt --write src` on session idle.

## Structure and pitfalls

- `src/main.tsx` mounts `src/App.tsx`; `src/protocols.ts` contains static data and coverage rules. `src/Views.tsx` renders the matrix/table; `src/Details.tsx` contains the guide and details drawer.
- Placement order determines the matrix trace. A `layer: null` placement can count toward stage coverage but has no matrix cell; primary roles take precedence over partial roles.
- If protocol counts change, update the hard-coded counts in `src/Details.tsx` and `index.html`. New categories also need `--hue` rules in `src/index.css`.
- `wrangler.jsonc` serves `dist/` as static assets on a custom domain; workers.dev and preview URLs are disabled.

## Conventions

- Use Tailwind for styling and Base UI for components; reuse the wrappers in `src/ui/components/`.
- Theme tokens and dark-mode overrides are in `src/index.css`; dark mode uses the `.dark` class on `<html>`.
- Do not use `useEffect`; other React effect hooks are also lint-restricted in product code.
- Do not add unrequested comments or Markdown files.
