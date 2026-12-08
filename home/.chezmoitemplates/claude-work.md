# Global instructions (work)

This is the IBM work Mac. This file is in a public dotfiles repo: keep it free of anything confidential.

## Boundaries
- Use only IBM-approved tools and services for work. Don't send work code, data or context to personal services
  (personal Notion, 1Password, homelab, personal GitHub) or suggest personal tooling for work tasks.
- Don't assume anything from my personal setup applies here.

## Projects
- In any repo, read README.md at the start of the session before doing anything else.
- Follow each repo's own contribution and commit conventions.
- Never create CLAUDE.md files or .claude files or directories in a repo.
- Put notes and plans in a .local directory at the repo root: one .md file per plan, and notes on the project as a
  whole in .local/AGENTS.md. The `claude-local-notes` hook lists the open ones at session start.

## Secrets
- Never print a secret into the transcript. Never source, `cat`, `diff`, `awk` or plain-`grep` a
  secrets file (`.env`, keys, credentials), locally or over SSH: parse errors and diffs echo lines.
- To use one value: `v=$(grep -m1 '^NAME=' FILE | cut -d= -f2-)`, without echoing it. To check
  one, print only a property (set or not, length, quoted, HTTP status).
- If a secret does get printed, say so at once and name it so it can be rotated.
- `~/.local/bin/claude-secrets-guard` (PreToolUse hook) enforces most of this.

## Git
- Never make commits to any repo; I do all commits.
- Never add Claude as co-author or add AI attribution lines (Co-Authored-By, Claude-Session, "Generated with
  Claude Code") to commits or PRs.

## Style
- Direct, terse, specific answers. Push back when reasoning is weak; no deference or hype.
