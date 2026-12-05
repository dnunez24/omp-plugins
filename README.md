# omp-plugins

A monorepo of [Oh My Pi](https://omp.sh) plugins, published as a plugin marketplace (`.omp-plugin/marketplace.json`).

## Plugins

| Plugin               | Source        | Description                                                                                                                                                          |
| -------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [rex](./plugins/rex) | `plugins/rex` | Integrates Oh My Pi with the Rex terminal app: at session start and after compaction it asks the Rex CLI for guidance and queues it as hidden context for the model. |

## Install

Add the marketplace, then install a plugin from it:

```sh
omp plugin marketplace add dnunez24/omp-plugins
omp plugin install rex@dnunez24-omp-plugins
```

## Development

Requires Node.js ≥ 22.18 and the [Vite+](https://viteplus.dev) CLI (`vp`). `vp install` fetches the pinned pnpm version.

```sh
vp install        # install dependencies (also installs Lefthook hooks)
vp check          # format, lint, and type-check
vp test           # run the test suite
vp run ready      # full local gate: check + test
```

## Hooks

Lefthook is wired through `package.json`'s `prepare` script and runs the quality gates:

- `pre-commit`: `vp check --fix` on staged source, JSON, Markdown, and YAML files (fixed files are restaged)
- `pre-push`: `vp check && vp test`

## License

[MIT](./LICENSE)
