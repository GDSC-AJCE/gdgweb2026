# Claude Code Rules — GDG on Campus AJCE

See [AGENTS.md](file:///d:/DEV/GDG/newwebsite/AGENTS.md) for complete invariants, architecture, and constraints.

## Invariants & Guardrails
- **100% Google Ecosystem:** Exclusively Cloud Firestore, Firebase Auth (Google SSO), Firebase Storage, and Google Gemini API (`@google/genai`). Never introduce third-party auth or databases.
- **Design System:** "Campus Sky" — white canvas, ink `#141414` General Sans titles, pale sky rounded cards, coloured keycap buttons and pill tags, GDG mascot, capsules and hills artwork; Google colours (Blue `#4285f4`, Red `#ea4335`, Yellow `#fbbc04`, Green `#34a853`) only in artwork, buttons, play elements (hero sky and tiles, footer letters, block tiles, skate track, journey cards, next-stop strips) and status. Shared public components live in `components/site/`, tokens in `styles/site.css`; see `design.md`.
- **CodeRabbit Workflow:** `.coderabbit.yaml` defines assertive PR reviews, SkillSpector security checks, and stack integrity gates.
- **Runtime Guardrails:** All user prompts and AI generation must validate through `lib/guardrails.ts`.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
