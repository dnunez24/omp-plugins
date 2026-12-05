# omp-plugins

A monorepo of [Oh My Pi](https://omp.sh) plugins, published as a plugin marketplace (`.omp-plugin/marketplace.json`).

## Plugins

| Plugin               | Source        | Description                                                                                                                                                           |
| -------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [rex](./plugins/rex) | `plugins/rex` | Integrates Oh My Pi with the Rex terminal app: at the start of an interactive session it asks the Rex CLI for guidance and queues it as hidden context for the model. |

## Requirements

- Node.js ≥ 22.18 (mise installs a compatible version; the repo refuses to install on older Node)
- pnpm (installed automatically via `vp install`)

## Development

```bash
vp install        # install dependencies (also installs Lefthook hooks)
vp check          # format, lint, and type-check
vp test           # run the test suite
vp run ready      # full local gate: check + test
```

## Hooks

Lefthook is wired through `package.json`'s `prepare` script and runs the quality gates:

- `pre-commit`: `vp check --fix` on staged TypeScript files (fixed files are restaged)
- `pre-push`: `vp check && vp test`

## Release

`rex` is the first plugin. Its npm artifact name, marketplace version, and
publish target are still under review — see `plugins/rex/package.json`
before publishing.

## License

[MIT](./LICENSE)
