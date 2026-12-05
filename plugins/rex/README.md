# Rex Oh My Pi Extension

Integrates Oh My Pi (and vanilla [Pi](https://pi.dev)) with the [Rex](https://www.superlogical.com/rex) terminal app.

At the start of each interactive (`tui`) session, and again after each compaction, the extension runs:

```sh
rex __internal session-start
```

When the CLI prints guidance (exit 0, non-empty stdout), the extension queues it as
hidden context (`customType: com.superlogical.rex`) for the next model turn.

The extension does nothing when:

- the session is not interactive (`ctx.mode !== "tui"`),
- the Rex CLI cannot start (not installed),
- the CLI exits non-zero, times out, or prints no guidance.

The call has a time limit (`REX_TIMEOUT_MS = 500`), so a slow Rex server cannot stall session start.

## Security

The extension runs the first `rex` executable on your `PATH` and gives its stdout to the
model as context. Make sure `rex` on your `PATH` is the Rex CLI.

## Install

From the Oh My Pi plugin marketplace:

```sh
omp plugin marketplace add dnunez24/omp-plugins
omp plugin install rex@dnunez24-omp-plugins
```

## Development

From the repository root:

```sh
vp install       # install dependencies
vp check         # format, lint, and type-check
vp test          # run tests
```

## License

[MIT](./LICENSE)
