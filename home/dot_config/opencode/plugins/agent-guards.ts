// OpenCode side of the Claude Code hooks in ~/.local/bin, so both agents follow the same guards:
// - claude-secrets-guard: a bash or read call that would print a .env, key or credentials file is rejected
//   (throwing in tool `execute.before` fails that call alone).
// - claude-local-notes: the session's repo's open .local/ feature notes, and other repos' open notes that mention
//   it, go into the system instructions of each model request (worked out once per session).
// Both scripts take Claude Code's hook JSON on stdin; if one is missing or fails, the call goes ahead as normal.
import { Plugin } from "@opencode/plugin";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";

type HookOutput = {
  hookSpecificOutput?: { permissionDecision?: string; permissionDecisionReason?: string; additionalContext?: string };
};

function hook(name: string, payload: object): HookOutput | undefined {
  try {
    const out = execFileSync(join(homedir(), ".local/bin", name), {
      input: JSON.stringify(payload),
      encoding: "utf8",
      timeout: 5000,
    });
    return out.trim() ? (JSON.parse(out) as HookOutput) : undefined;
  } catch {
    return undefined;
  }
}

const str = (v: unknown) => (typeof v === "string" ? v : undefined);

export default Plugin.define({
  id: "agent-guards",
  async setup(ctx) {
    await ctx.tool.hook("execute.before", (event) => {
      const input = (event.input ?? {}) as Record<string, unknown>;
      const command = str(input.command);
      const file = str(input.filePath) ?? str(input.file_path) ?? str(input.path);
      const payload =
        command !== undefined
          ? { tool_name: "Bash", tool_input: { command } }
          : file !== undefined && /read/i.test(event.tool)
            ? { tool_name: "Read", tool_input: { file_path: file } }
            : undefined;
      if (!payload) return;
      const out = hook("claude-secrets-guard", payload)?.hookSpecificOutput;
      if (out?.permissionDecision === "deny") throw new Error(out.permissionDecisionReason ?? "Blocked by claude-secrets-guard");
    });

    const notes = new Map<string, string>();
    await ctx.session.hook("context", async (event) => {
      let text = notes.get(event.sessionID);
      if (text === undefined) {
        let cwd = process.cwd();
        try {
          cwd = (await ctx.session.get({ sessionID: event.sessionID })).location.directory;
        } catch {}
        text = hook("claude-local-notes", { cwd, source: "startup" })?.hookSpecificOutput?.additionalContext ?? "";
        notes.set(event.sessionID, text);
      }
      if (text) event.system.push({ type: "text", text });
    });
  },
});
