# TODO.eslint — lint suppressions inventory (oxlint)

Status: **clean** — `npm run lint` (oxlint 1.99.0) exits 0.

Tooling: oxlint, zero-config (no `.oxlintrc.json` / `.eslintrc*` anywhere).

Handoff note: remove each remaining entry when its underlying issue is resolved.

## Resolved lint issue

`getStrongPassword` is exposed as `window.getStrongPassword` because `SITE_SCHEMA` invokes it through `javascript://` links. The nav-generator evaluates those links at runtime, so static analysis cannot see the call.

## Code changes made instead of disabling rules

These were real fixes, listed so nobody re-introduces the pattern:

1. **Unused catch bindings removed** — Earlier changes replaced `catch (err) {}` with `catch {}` in password-generation and URL Porter fallback paths. Keep the binding omitted when the catch does not use it.
2. **`url-porter.clean-config.js`** needed no suppressions — its top-level `catch (error)` uses the binding (logs `error.message`).

## Known friction if rules are tightened later

For stricter rulesets (e.g. `no-empty`, `no-console`, pedantic groups):

- **Fallback catches** in `getUrlPorterConfigs`, `fetchAndFormatJson`, and `getUrlPorterSectionForNav` return `""` or `"[]"` for expected network or config failures. If stricter rules flag them, add comments for expected failures or extract shared fetch handling; do not add blanket disables.
- **`console.log`** in the `urlPorterBookmarks` event handler provides extension-payload diagnostics; decide whether to keep or remove it if logging rules change.
- **Regex-heavy string cleanup** in `getUrlPorterSectionForNav` may trip complexity or regex rules. Scheme-stripping logic also appears in `url-porter.clean-config.js`; extract it only if both sides change together.
