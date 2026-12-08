# Dotfiles

Personal dotfiles managed with [Chezmoi](https://chezmoi.io) and [Mise](https://mise.jdx.dev).

## Quick Start

### Linux VM

```bash
./setup/linux-vm.sh
```

Weekly upkeep (once, with sudo): `sudo ./setup/vm-maintenance.sh` adds Rex's apt repo to unattended-upgrades and
reboots on Sundays at 04:00 only when an update needs it. Rex comes back by itself (`rex.socket` and `rex.service`
enabled by `run_onchange_after_rex-startup.sh`), Rexume reopens the Claude sessions, and the user timer
`rex-refresh.timer` (Sundays 04:30) restarts the Rex server when Rex was upgraded but no reboot happened.

### Mac

```bash
./setup/mac.sh   # Homebrew, mise (into ~/.local/bin), then chezmoi init --apply
```

`chezmoi init` asks once for the machine type, personal, work (IBM) or runner, and for work, your IBM git email.

mise is always installed with its own installer into `~/.local/bin`, never through brew: `.shellrc` activates that
copy and `mise self-update` only works on it. Brew holds only what mise can't install: Mac apps (casks) listed in
`home/run_onchange_after_brew-bundle.sh.tmpl`, installed by `brew bundle` whenever that list changes, plus rexume
from its own script.

**Work (IBM) Mac:** choose `work` as the machine type. IBM GitHub signs in through the gh CLI, IBM commits use
the IBM email, and Claude gets the work instructions. Personal repos (`~/github-personal/`, `~/github/`) still go
over SSH with the personal 1Password agent (github.com only), as on the personal Mac; no GitHub token or vault
loading. After `chezmoi apply`:

```bash
task gh            # gh auth login in the browser: github.com, github.ibm.com, ibm.ghe.com (skips hosts already signed in)
task gh:refresh    # sign in again to github.ibm.com and ibm.ghe.com in the browser, even if already signed in
```

`task gh` comes from the global Taskfile (`home/Taskfile.yml.tmpl` → `~/Taskfile.yml`) and works from any folder.

The work Mac also gets IBM's Vault Radar git hooks (no-ops where `/opt/vault-radar` is missing), and chezmoi keeps
`~/.ibm` (IBM Cloud credentials for direnv; never stored here) at 700/600 on every apply.

**Build runner (the Mac mini running GitHub Actions jobs):** choose `runner` as the machine type. Jobs run as this
user, so it gets the shell, editor, mise tools and git config but no personal secrets: no `.1password-personal` or
GitHub token helper, no 1Password SSH agent or CLI, no 1Password aliases, and no Claude instructions. Xcode, the
runner and the jobs' brew tools are set up separately (not by chezmoi).

Claude Code's global instructions (`~/.claude/CLAUDE.md`) come from `home/.chezmoitemplates/`: `claude-work.md` on
the work Mac, `claude-personal.md` everywhere else. Edit those files (not `dot_claude/CLAUDE.md.tmpl`, which only
picks one); this repo is public, so the work file stays generic. OpenCode's global rules
(`~/.config/opencode/AGENTS.md`) are rendered from the same files, so both agents follow one set of instructions.

Two agent hooks, shared by Claude Code and OpenCode (scripts in `home/dot_local/bin/`):
- `claude-secrets-guard` refuses Bash/Read calls that would print a `.env`, key or credentials file.
- `claude-local-notes` gives each session its repo's open `.local/` feature notes, plus other repos' open notes that
  mention it.

Claude Code runs them from `~/.claude/settings.json`, which chezmoi doesn't manage (Claude Code writes to it), so
`run_onchange_after_claude-*.sh.tmpl` merge the hook entries in with `jq`. OpenCode runs them through the plugin
`home/dot_config/opencode/plugins/agent-guards.ts`.

`agent-done` (`home/dot_local/bin/`) lets a scheduled agent close its own tab when it's finished (incident triage
agents call it after "Resolved"/"Fixed"); it refuses outside the `scheduled-agents` Rex session.

The answers live in `~/.config/chezmoi/chezmoi.toml` on that machine, not in this (public) repo. Personal machines
keep the 1Password-backed token (`GITHUB_TOKEN`, `.1password-personal`).

## Where Things Are

The files are the documentation; this list only says where to look.

| What | Defined in |
| --- | --- |
| Every command-line tool, language and nvim language server | `home/dot_config/mise/config.toml` |
| Mac apps (brew casks) | `home/run_onchange_after_brew-bundle.sh.tmpl` |
| Shell: PATH, mise, direnv, weekly upgrade, aliases | `home/dot_shellrc.tmpl` |
| Zsh plugins (Antidote) | `home/dot_zsh_plugins.txt` |
| App configs (nvim, git, rex, zellij, ghostty, omp, lsd, opencode) | `home/dot_config/<app>/` |
| nvim language servers | `home/dot_config/nvim/lsp/`, enabled in `nvim/init.lua` |
| Work vs personal differences | `{{ if get . "work" }}` blocks in the `.tmpl` files, `home/.chezmoiignore` |
| Setup scripts chezmoi runs | `home/run_*.sh.tmpl` |

chezmoi runs `mise install` after writing the mise config and again whenever it changes. `.shellrc` upgrades
everything once a week in the background, logged to `~/.local/state/mise/upgrade.log`.

## 1Password Integration

### Project Secrets (Service Account)

For automatic env var loading in projects:

```bash
# Store service account token (once, not in git)
mkdir -p ~/.config/op
echo "your-token" > ~/.config/op/service-account-token
chmod 600 ~/.config/op/service-account-token
```

In your project, create `.env.op`:

```
DATABASE_URL=op://Vault/Database/url
API_KEY=op://Vault/Service/key
```

And `.mise.toml`:

```toml
[env]
_.source = "op inject -i .env.op"
```

Secrets load automatically when you `cd` into the project.

### Personal Vault (Interactive)

```bash
1l  # Sign in to 1Password
1i  # Inject env vars from ~/.1password-personal
```

## Structure

```
dotfiles/
├── .chezmoiroot          # "home": the chezmoi source is home/, not the repo root
├── home/                 # Chezmoi source (maps to ~/)
│   ├── .chezmoi.toml.tmpl  # OS detection (mac/linux), work-machine prompt
│   ├── dot_shellrc.tmpl  # → ~/.shellrc
│   ├── dot_config/       # → ~/.config/ (mise/config.toml: every tool)
│   └── run_*.sh.tmpl     # Setup scripts
└── setup/
    ├── mac.sh            # Mac bootstrap
    └── linux-vm.sh       # Linux bootstrap
```

## Common Commands

```bash
# Apply dotfile changes
chezmoi apply

# Preview changes
chezmoi diff

# Add a new config file
chezmoi add ~/.config/newapp/config

# Update tools
mise install

# See installed tools
mise current
```
