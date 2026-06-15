---
trigger: always_on
---

Readability Refactor Rule

Do NOT use regex-based formatting.

Do NOT use string replacement formatting.

Use a proper HTML parser.

Requirements:

1. Preserve all attributes.
2. Preserve all data-* attributes.
3. Preserve all inline scripts exactly.
4. Preserve all inline styles exactly.
5. Preserve tag order exactly.
6. Preserve script execution order.
7. Preserve link order.
8. Preserve meta tag order.

Formatting only.

No semantic changes.

Before saving:

Validate:

* tag count before vs after
* script count before vs after
* style block count before vs after
* form element count before vs after

All counts must match.

```
```
