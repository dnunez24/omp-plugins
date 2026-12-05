import { describe, expect, it, vi } from "vite-plus/test";
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import extension, {
  REX_MESSAGE_TYPE,
  REX_SESSION_START_ARGS,
  REX_TIMEOUT_MS,
} from "../src/main.ts";

interface ExecResultValue {
  code: number;
  stdout: string;
  stderr: string;
  killed: boolean;
}

type Handler = (event: unknown, ctx: { mode: string }) => Promise<void> | void;

interface MockOverrides {
  execResult?: ExecResultValue;
  execError?: Error;
}

function isExtensionAPI<T>(value: T): value is T & ExtensionAPI {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (!("on" in value) || !("exec" in value) || !("sendMessage" in value)) {
    return false;
  }
  const on = value.on;
  const exec = value.exec;
  const sendMessage = value.sendMessage;
  return (
    typeof on === "function" &&
    typeof exec === "function" &&
    typeof sendMessage === "function"
  );
}

function createHarness(overrides: MockOverrides = {}) {
  const exec =
    overrides.execError !== undefined
      ? vi.fn().mockRejectedValue(overrides.execError)
      : vi.fn().mockResolvedValue(
          overrides.execResult ?? {
            code: 0,
            stdout: "Rex guidance for agents",
            stderr: "",
            killed: false,
          },
        );
  const sendMessage = vi.fn();
  const handlers = new Map<string, Handler>();

  const raw = {
    on: (event: string, handler: Handler) => {
      handlers.set(event, handler);
    },
    exec,
    sendMessage,
  };
  if (!isExtensionAPI(raw)) {
    throw new Error("harness must implement on/exec/sendMessage");
  }
  const pi = raw;

  return {
    pi,
    exec,
    sendMessage,
    trigger(mode = "tui", event = "session_start") {
      const handler = handlers.get(event);
      if (handler === undefined) {
        throw new Error(`${event} handler was not registered`);
      }
      return handler({}, { mode });
    },
  };
}

async function runExtension(
  harness: ReturnType<typeof createHarness>,
  mode = "tui",
  event = "session_start",
) {
  await Promise.resolve(harness.trigger(mode, event));
}

describe("rex extension", () => {
  it("registers a session_start handler on the extension API", () => {
    const harness = createHarness();
    extension(harness.pi);
    expect(() => harness.trigger("tui")).not.toThrow();
  });

  it("passes Rex guidance to the next turn of an interactive session", async () => {
    const harness = createHarness();
    extension(harness.pi);

    await runExtension(harness);

    expect(harness.exec).toHaveBeenCalledWith(
      "rex",
      [...REX_SESSION_START_ARGS],
      { timeout: REX_TIMEOUT_MS },
    );
    expect(harness.sendMessage).toHaveBeenCalledTimes(1);
    expect(harness.sendMessage).toHaveBeenCalledWith(
      {
        customType: REX_MESSAGE_TYPE,
        attribution: "agent",
        content: "Rex guidance for agents",
      },
      { deliverAs: "nextTurn" },
    );
  });

  it("does nothing in a non-interactive session", async () => {
    const harness = createHarness();
    extension(harness.pi);

    await runExtension(harness, "print");

    expect(harness.exec).not.toHaveBeenCalled();
    expect(harness.sendMessage).not.toHaveBeenCalled();
  });

  it("does nothing when the rex CLI cannot start", async () => {
    const harness = createHarness({
      execError: new Error("spawn rex ENOENT"),
    });
    extension(harness.pi);

    await runExtension(harness);

    expect(harness.sendMessage).not.toHaveBeenCalled();
  });

  it("does nothing when Rex exits with a non-zero code", async () => {
    const harness = createHarness({
      execResult: {
        code: 1,
        stdout: "Rex guidance for agents",
        stderr: "boom",
        killed: false,
      },
    });
    extension(harness.pi);

    await runExtension(harness);

    expect(harness.sendMessage).not.toHaveBeenCalled();
  });

  it("does nothing when Rex prints no guidance", async () => {
    const harness = createHarness({
      execResult: { code: 0, stdout: "   \n  ", stderr: "", killed: false },
    });
    extension(harness.pi);

    await runExtension(harness);

    expect(harness.sendMessage).not.toHaveBeenCalled();
  });

  it("registers a session_compact handler on the extension API", () => {
    const harness = createHarness();
    extension(harness.pi);
    expect(() => harness.trigger("tui", "session_compact")).not.toThrow();
  });

  it("re-sends guidance on compaction", async () => {
    const harness = createHarness();
    extension(harness.pi);

    await runExtension(harness, "tui", "session_compact");

    expect(harness.exec).toHaveBeenCalledWith(
      "rex",
      [...REX_SESSION_START_ARGS],
      { timeout: REX_TIMEOUT_MS },
    );
    expect(harness.sendMessage).toHaveBeenCalledTimes(1);
    expect(harness.sendMessage).toHaveBeenCalledWith(
      {
        customType: REX_MESSAGE_TYPE,
        attribution: "agent",
        content: "Rex guidance for agents",
      },
      { deliverAs: "nextTurn" },
    );
  });

  it("does nothing on compaction in a non-interactive session", async () => {
    const harness = createHarness();
    extension(harness.pi);

    await runExtension(harness, "print", "session_compact");

    expect(harness.exec).not.toHaveBeenCalled();
    expect(harness.sendMessage).not.toHaveBeenCalled();
  });

  it("does nothing on compaction when Rex prints no guidance", async () => {
    const harness = createHarness({
      execResult: { code: 0, stdout: "   \n  ", stderr: "", killed: false },
    });
    extension(harness.pi);

    await runExtension(harness, "tui", "session_compact");

    expect(harness.sendMessage).not.toHaveBeenCalled();
  });

  it("trims trailing whitespace from the guidance", async () => {
    const harness = createHarness({
      execResult: {
        code: 0,
        stdout: "Rex guidance for agents\n\n",
        stderr: "",
        killed: false,
      },
    });
    extension(harness.pi);

    await runExtension(harness);

    expect(harness.sendMessage).toHaveBeenCalledWith(
      expect.objectContaining({ content: "Rex guidance for agents" }),
      expect.anything(),
    );
  });
});
