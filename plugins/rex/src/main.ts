import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

/** Custom message type of the Rex guidance that the extension gives to the model. */
export const REX_MESSAGE_TYPE = "com.superlogical.rex";

/** Maximum time for the Rex CLI call, so that a slow Rex server cannot stall startup. */
export const REX_TIMEOUT_MS = 500;

/** Arguments for the Rex CLI. They print the guidance that Rex gives agents at session start. */
export const REX_SESSION_START_ARGS = [
  "__internal",
  "session-start",
  "--agent",
  "omp",
] as const;

/**
 * Sends the Rex guidance to the next turn. Does nothing outside a Rex pane, when the Rex
 * CLI cannot start or prints no guidance.
 */
async function sendRexGuidance(
  pi: ExtensionAPI,
  ctx: { mode: string },
): Promise<void> {
  if (ctx.mode !== "tui") {
    return;
  }

  let result;
  try {
    result = await pi.exec("rex", [...REX_SESSION_START_ARGS], {
      timeout: REX_TIMEOUT_MS,
    });
  } catch {
    // The spawn fails when the rex CLI is not installed: there is no Rex to integrate with.
    return;
  }

  const guidance = result.stdout.trim();
  if (result.code !== 0 || guidance === "") {
    return;
  }

  pi.sendMessage(
    { customType: REX_MESSAGE_TYPE, attribution: "agent", content: guidance },
    { deliverAs: "nextTurn" },
  );
}

/**
 * Oh My Pi extension for the Rex terminal app.
 *
 * At the start of each interactive session — and again after every compaction, when the
 * guidance would otherwise be discarded — the extension asks the Rex CLI for agent guidance.
 * The guidance tells the model about the Rex pane and the `rex` commands it can use.
 * The extension queues the guidance as hidden context for the next turn.
 * Outside a Rex pane, the CLI prints nothing, so the extension does nothing.
 */
export default function rexExtension(pi: ExtensionAPI): void {
  pi.on("session_start", async (_event, ctx) => {
    await sendRexGuidance(pi, ctx);
  });
  pi.on("session_compact", async (_event, ctx) => {
    await sendRexGuidance(pi, ctx);
  });
}
