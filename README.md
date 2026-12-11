<p align="center">
  <img src="./assets/loopzero-di-header.png" alt="LoopZero DI, dependency injection for agent apps. 3 packages: di, di-agent and orm." width="100%">
</p>

<h1 align="center">Dependency injection for agent apps.</h1>

<p align="center">
  A NestJS-flavoured IoC container, agent-aware DI and a DI-driven ORM, in three packages.<br>
  They came out of <code>loopzero-sdk</code> on 2026-06-18, so the SDK stays an agent runtime and these evolve on their own cadence.
</p>

<p align="center">
  <a href="#packages"><strong>Packages</strong></a> ·
  <a href="#relationship-to-loopzero-sdk"><strong>Relationship to the SDK</strong></a> ·
  <a href="#develop"><strong>Develop</strong></a> ·
  <a href="#contributing"><strong>Contributing</strong></a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-C4E34F?style=flat-square&labelColor=111415"></a>
  <a href="https://www.npmjs.com/package/loopzero-di"><img alt="npm" src="https://img.shields.io/npm/v/loopzero-di?style=flat-square&label=loopzero-di&color=C4E34F&labelColor=111415"></a>
  <a href="https://github.com/getloopscale/loopzero#status"><img alt="Status" src="https://img.shields.io/badge/status-beta-C4E34F?style=flat-square&labelColor=111415"></a>
</p>

<table>
  <tr>
    <td align="center"><strong>3</strong><br>packages</td>
    <td align="center"><strong>di</strong><br>IoC container</td>
    <td align="center"><strong>di-agent</strong><br>agent-aware DI</td>
    <td align="center"><strong>orm</strong><br>DI-driven ORM</td>
  </tr>
</table>

## Packages

| Package | What it is |
| --- | --- |
| `loopzero-di` | Lightweight TypeScript IoC container (NestJS-compatible: `@Injectable`, `@Inject`, `@Module`, 3 scopes). |
| `loopzero-di-agent` | Agent-first DI integration — `@InjectAgent()` + `createAgentProvider()` for a REQUEST-scoped `loopzero-sdk` Agent per HTTP request. |
| `loopzero-orm` | Repository pattern + `@InjectRepository` + `@Transactional` over `drizzle-orm`, on top of `loopzero-di`. |

## Relationship to `loopzero-sdk`

`loopzero-di-agent` consumes `loopzero-sdk` as a **published npm dependency** (`^1.9.0`), not a workspace link. Decorators are an OPTIONAL DX layer: the SDK itself does not require them.

## Develop

```bash
nvm use
corepack enable && corepack prepare pnpm@9.15.0 --activate
pnpm install
pnpm build
pnpm test
```

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) — it covers the `workspace → develop → main` promotion
flow, the four commands that gate a change, and the test-first requirement. For a security
problem, follow the [security policy](https://github.com/getloopscale/loopzero-di/security/policy) rather than opening a public issue.

Repository-level changes are recorded in [CHANGELOG.md](CHANGELOG.md); each package keeps its
own alongside its source.

## History

The three packages began inside `loopzero-sdk` and were split out on 2026-06-18, so
that the SDK could stay a cohesive agent harness while these DI concerns moved at
their own pace. The commit history here was rebuilt on 2026-08-17: the imported
history described a repository these packages no longer live in, down to files and
pull requests that never came with them, and rewriting the messages alone was not
enough to fix that. What you see is a reconstruction of how the packages are built
up, not a transcript of the days they were written. The published versions on npm
are unaffected.

## License

[Apache-2.0](LICENSE) — © 2026 getloopscale.com
