# Rex Oh My Pi Extension

Integrates Oh My Pi with the Rex terminal app.

At the start of each interactive (`tui`) session, the extension runs:

```
rex __internal session-start --agent omp
```

and, when the CLI prints guidance (exit 0, non-empty stdout), queues it as
hidden context (`customType: com.superlogical.rex`) for the next model turn.

The extension deliberately does nothing when:

- the session is not interactive (`ctx.mode !== "tui"`),
- the Rex CLI cannot be started (not installed),
- the CLI exits non-zero or prints no guidance.

The call is bounded (`REX_TIMEOUT_MS = 500`) so a slow Rex server cannot stall session start.

## Install

The published artifact is `@dnunez24/rex-omp-plugin` (see `plugins/rex/package.json`).

Via the Oh My Pi plugin marketplace (`.omp-plugin/marketplace.json`), or by pointing
Oh My Pi at this package (`"omp": { "extensions": ["./src/main.ts"] }` is already declared
in `package.json`).

## Development

From the repository root (or this directory):

```bash
vp install       # install dependencies
vp check         # lint + type-check
vp test          # run tests
```

## License

[MIT](./LICENSE)
