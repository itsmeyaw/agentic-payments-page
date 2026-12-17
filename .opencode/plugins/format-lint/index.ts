import { execFile } from "node:child_process"
import { promisify } from "node:util"
import { Plugin } from "@opencode/plugin"

const run = promisify(execFile)
const EDIT_TOOLS = new Set(["edit", "write", "patch", "apply_patch"])

export default Plugin.define({
  id: "format-lint",
  async setup(ctx) {
    const cwd = ctx.location.directory
    const sh = (args: string[]) =>
      run("pnpm", ["exec", ...args], { cwd }).then(
        () => "",
        (e: { stdout?: string; stderr?: string }) => `${e.stdout ?? ""}${e.stderr ?? ""}`.trim(),
      )

    const lint = await ctx.tool.hook("execute.after", async (event) => {
      if (event.status !== "completed" || !EDIT_TOOLS.has(event.tool)) return
      const out = await sh(["oxlint", "src"])
      if (out && typeof event.result.content === "string")
        event.result = { ...event.result, content: `${event.result.content}\n\nLint:\n${out}` }
    })

    const controller = new AbortController()
    void (async () => {
      for await (const _ of ctx.event.subscribe({ types: ["session.idle"], signal: controller.signal }))
        await sh(["oxfmt", "--write", "src"])
    })()

    return () => {
      controller.abort()
      void lint.dispose()
    }
  },
})
