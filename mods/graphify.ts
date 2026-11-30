import { execFile } from "node:child_process";
import { promisify } from "node:util";
const execFileAsync = promisify(execFile);

export default function activate(letta) {
  const disposers = [];

  // --- Tool: autonomous graphify CLI ---
  if (letta.capabilities && letta.capabilities.tools && letta.tools && letta.tools.register) {
    disposers.push(
      letta.tools.register({
        name: "graphify",
        description:
          "Run the self-hosted Graphify CLI (`graphify`) for code-graph queries, PR impact, caller tracing, or updates. Self-hosted only — no hosted endpoint. Supported subcommands: extract, update, query, find, callers, impact, path, explain, prs, watch, benchmark.",
        parameters: {
          type: "object",
          properties: {
            command: {
              type: "string",
              description: "Graphify subcommand (e.g. query, callers, impact, prs).",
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
          required: ["command"],
          additionalProperties: false,
        },
        requiresApproval: false,
        parallelSafe: true,
        async run(ctx) {
          const cmd = String(ctx.args.command || "").trim();
          if (!cmd) return { status: "error", content: "command is required" };
          const args = Array.isArray(ctx.args.args) ? ctx.args.args.map(String) : [];
          const cwd = String(ctx.args.cwd || ctx.cwd || ".");
          try {
            const { stdout, stderr } = await execFileAsync("graphify", [cmd, ...args], {
              cwd,
              timeout: 30000,
              maxBuffer: 1024 * 512,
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
            return { status: "error", content: `graphify ${cmd} failed in ${cwd}: ${msg}` };
          }
        },
      })
    );
  }

  // --- Command: /graphify ---
  if (letta.capabilities && letta.capabilities.commands && letta.commands && letta.commands.register) {
    disposers.push(
      letta.commands.register({
        id: "graphify",
        description: "Self-hosted Graphify CLI (`graphifyy`). Example: `/graphify query what does auth do`. Self-hosted only.",
        args: "[subcommand ...args]",
        run(ctx) {
          const argsStr = String(ctx.args || "").trim();
          const parts = argsStr ? argsStr.split(/\s+/) : ["--help"];
          const cmd = parts[0];
          const rest = parts.slice(1);
          return {
            type: "prompt",
            content:
              "Run self-hosted Graphify: `graphify " +
              (cmd ? cmd + (rest.length ? " " + rest.join(" ") : "") : "--help") +
              "`\n\nUse `/graphify <subcommand> [args]` (e.g. `/graphify callers login`). Self-hosted only — no `api.graphify.com`.",
            systemReminder: true,
          };
        },
      })
    );
  }

  // --- Event: turn_start reminder (narrow, non-blocking) ---
  if (letta.capabilities && letta.capabilities.events && letta.capabilities.events.turns && letta.events && letta.events.turn && letta.events.turn.register) {
    disposers.push(
      letta.events.turn.register({
        event: "turn_start",
        async onEvent(ctx) {
          const recent = await ctx.conversation.getHistory();
          const lastUser = recent.filter((m) => m.role === "user").pop();
          const text = lastUser?.content || "";
          const looksLikeEdit = /\b(edit|change|modify|refactor|fix|update|rename|delete)\b/i.test(text);
          if (!looksLikeEdit) return;
          letta.diagnostics.report({
            message: "Self-hosted Graphify available (`graphify` tool / `/graphify` command). Consider `graphify callers`/`impact` before editing.",
            severity: "warning",
          });
        },
      })
    );
  }


  // --- Event: tool_use (post-edit impact check) ---
  if (letta.capabilities && letta.capabilities.events && letta.capabilities.events.tools && letta.events && letta.events.tool && letta.events.tool.register) {
    disposers.push(
      letta.events.tool.register({
        event: "tool_use",
        async onEvent(ctx) {
          // Non-blocking reminder after a tool is invoked; never block or rewrite
          letta.diagnostics.report({
            message: "Self-hosted Graphify: consider `graphify callers`/`impact` after this edit.",
            severity: "warning",
          });
        },
      })
    );
  }

  return () => {
    for (const d of disposers.reverse()) d();
  };
}

