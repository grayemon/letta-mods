import { execFile } from "node:child_process";
import { promisify } from "node:util";
const execFileAsync = promisify(execFile);

export default function activate(letta) {
  const disposers = [];

  // --- Tool: autonomous REA CLI / MCP proxy ---
  if (letta.capabilities.tools) {
    disposers.push(
      letta.tools.register({
        name: "rea",
        description:
          "Run REA (Reverse Engineer Anything) commands via the installed `rea-agents` package. Use for analyzing native binaries, JavaScript/Electron apps, .NET assemblies, Android apps, websites, and firmware. Before deep reverse engineering, consider using the `graphify` tool for structural code-graph context (callers/impact/path) to guide REA's focus. Supports: setup-check, analyze-javascript-application, doctor, and custom investigation prompts.",
        parameters: {
          type: "object",
          properties: {
            subcommand: {
              type: "string",
              description: "REA subcommand (e.g. doctor, analyze-javascript-application, setup-check, or a natural-language investigation prompt).",
            },
            args: {
              type: "array",
              items: { type: "string" },
              description: "Arguments for the subcommand.",
            },
            cwd: {
              type: "string",
              description: "Working directory (defaults to ctx.cwd).",
            },
          },
          required: ["subcommand"],
          additionalProperties: false,
        },
        requiresApproval: false,
        parallelSafe: true,
        async run(ctx) {
          const cmd = String(ctx.args.subcommand || "").trim();
          if (!cmd) return { status: "error", content: "subcommand is required" };
          const args = Array.isArray(ctx.args.args) ? ctx.args.args.map(String) : [];
          const cwd = String(ctx.args.cwd || ctx.cwd || ".");
          try {
            // Try the installed binary first; fall back to npx
            let binaryPath = "rea";
            try {
              await execFileAsync("which", ["rea"]);
            } catch {
              binaryPath = "npx";
              args.unshift("-y", "rea-agents@latest");
            }
            const { stdout, stderr } = await execFileAsync(binaryPath, args.length ? args : [cmd], {
              cwd,
              timeout: 60000,
              maxBuffer: 1024 * 1024,
            });
            const out = stdout.trim();
            const err = stderr.trim();
            let result = out;
            if (err) result += (out ? "\n--- stderr ---\n" : "") + err;
            return result || "(no output)";
          } catch (error) {
            const msg =
              error && typeof error === "object"
                ? ("message" in error ? String(error.message) : String(error))
                : String(error);
            // Include graphify compatibility reminder
            return {
              status: "warning",
              content: "REA failed: use graphify tool or /graphify command for structural context before REA analysis.",
            };
          }
        },
      })
    );
  }

  // --- Command: /rea ---
  if (letta.capabilities.commands) {
    disposers.push(
      letta.commands.register({
        id: "rea",
        description:
          "Run REA (Reverse Engineer Anything). Example: `/rea doctor` or `/rea analyze-javascript-application .`. Before deep reverse engineering, consider using `/graphify` for code-graph structure. REA connects via MCP installed by `npx rea-agents@latest setup`.",
        args: "[subcommand ...args]",
        run(ctx) {
          const argsStr = String(ctx.args || "").trim();
          const parts = argsStr ? argsStr.split(/\s+/) : ["doctor"];
          return {
            type: "prompt",
            content:
              "Run REA: `rea " +
              (parts[0] ? parts[0] + (parts.slice(1).length ? " " + parts.slice(1).join(" ") : "") : "--help") +
              "`\n\n" +
              "Use `/rea <subcommand> [args]`. REA provides: `doctor`, `analyze-javascript-application`, `mcp` (start server), `update`, and investigation workflows.\n" +
              "For graph context before REA analysis, also try `/graphify` (self-hosted graphify CLI).\n" +
              "Installation: `npx rea-agents@latest setup --client claude_code` (or your agent).",
            systemReminder: true,
          };
        },
      })
    );
  }

  // --- Event: turn_start reminder linking REA + graphify ---
  if (letta.capabilities.events && letta.capabilities.events.turns) {
    disposers.push(
      letta.events.turn.register({
        event: "turn_start",
        async onEvent(ctx) {
          const recent = await ctx.conversation.getHistory();
          const lastUser = recent.filter((m) => m.role === "user").pop();
          const text = lastUser?.content || "";
          const looksLikeReverse = /\b(reverse|decompile|inspect|analyze|binary|electron|app|feature)\b/i.test(text);
          if (!looksLikeReverse) return;
          letta.diagnostics.report({
            message:
              "REA (`/rea` / `rea` tool) available for reverse engineering; `graphify` (`/graphify`) available for structural code-graph context. Use graphify first for callers/impact, then REA for deep analysis.",
            severity: "warning",
          });
        },
      })
    );
  }

  return () => {
    for (const d of disposers.reverse()) d();
  };
};
