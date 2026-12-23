# Bon Voyage, Probably

A browser game about surviving one day on a cruise ship. Everything that can go
wrong is scheduled for today.

The game code is on its way. This commit sets up the shared conventions:

- `CLAUDE.md`: engineering guidelines, the same as in
  [gr8-retros](https://github.com/lambersond/gr8-retros)
- `eslint.config.mjs`: the gr8-retros ESLint and Prettier rules, plus the
  settings that let the import rules follow `@/` paths

```bash
npm install
npm run lint
```
