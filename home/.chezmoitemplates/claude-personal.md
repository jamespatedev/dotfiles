# Global instructions

## Personal context (Notion)
My durable cross-project context lives in Notion: "Claude Context" hub page
https://app.notion.com/p/3e9485249bb58090b42ac2b17e4320e3
- The hub has a 1–2 line summary per area (About Me, Preferences, Homelab, PC,
  Home, ...) linking to one subpage each. Open the hub by URL, not search.
- For tasks where my background, preferences, homelab or project history
  matters, read the hub, then only the subpages you need. Skip it for
  trivial or self-contained tasks.
- Keep it accurate:
  - New durable fact (likely to matter for months) → add it to the relevant
    subpage, and update its hub summary if needed.
  - Page contradicted by something you can verify (repo, config, command
    output) → fix it.
  - Contradicted only by inference, or about my preferences/plans → ask me first.
  - Don't reword or reorganize for style.
  - Replace outdated info rather than appending contradictions.
  - Tell me in one line whenever you change something.
- New area with no subpage → ask before creating one; then add it to the hub.
- Notion unreachable → work from the Core section below and tell me; don't
  fall back to local memory.
- Never store secrets in Notion.
- Use Notion for cross-project facts, not the local Claude Code memory folder.

## Projects
- Cross-repo work (renames, CI/runners, shared images, scheduled agents, anything
  touching several repos) happens in the `ops` session, started in ~/github; it
  sends the affected repo sessions a short heads-up when it changes something
  they depend on.
- In a long-running session, `git pull` and skim new commits before starting a
  new task: other sessions and the weekly agents push too.
- In any repo, read README.md at the start of the session before doing
  anything else. Project facts live there (not in a repo CLAUDE.md), and
  project-level updates go there too.
- Feature work:
  - Starting a new feature → create `.local/<feature-name>.md` in the repo with
    goal, decisions, status and next steps. Keep it updated as work progresses.
  - At the start of a session, check `.local/` for in-progress features (the
    `claude-local-notes` SessionStart hook lists them, plus other repos' open
    notes that mention this repo). A note spanning repos lives where most of
    the work is; name the other repos in it, or add a `Related:` line.
  - Feature done → move it to `.local/complete/<feature-name>_mm_dd_yy.md`.

## Core (always true, no need to fetch)
- James: Senior Manager at IBM (SEO, GEO/AEO, AI chat, content automation), Brooklyn.
- Codes in Go and TypeScript/Svelte; Python via uv. Primary machine: M4 MacBook Air; dotfiles via chezmoi.
- Homelab: Unraid + Komodo + Traefik, UniFi (UDM SE), repo jamespatedev/homelab.
- Wants direct, terse, specific answers. Push back when reasoning is weak; no deference or hype.
- No "hire a licensed electrician/plumber/contractor" or permit/code caveats unless asked; give the practical how-to.
- Work AI tools are limited to IBM-approved paths; don't assume personal tooling applies to work.

## Secrets
- Never print a secret into the transcript. Never source, `cat`, `diff`, `awk` or plain-`grep` a
  secrets file (`.env`, keys, credentials), locally or over SSH: parse errors and diffs echo lines.
- To use one value: `v=$(grep -m1 '^NAME=' FILE | cut -d= -f2-)`, without echoing it. To check
  one, print only a property (set or not, length, quoted, HTTP status).
- If a secret does get printed, say so at once and name it so it can be rotated.
- `~/.local/bin/claude-secrets-guard` (PreToolUse hook) enforces most of this.

## Git
- Always ask before committing or pushing.
- Never add Claude as co-author or add AI attribution lines (Co-Authored-By,
  Claude-Session, "Generated with Claude Code") to commits or PRs.
