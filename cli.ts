import { Agent } from "./agent";
import { tools } from "./tools";

async function main() {
    const apiKey = process.env.API;
    if (!apiKey) {
        throw new Error("Missing API env var. Set API before running.");
    }

    const prompt = process.argv.slice(2).join(" ").trim();
    if (!prompt) {
        throw new Error("Usage: bun run cli.ts \"your prompt here\"");
    }

    const agent = new Agent({
        model: "gemini-3.1-flash-lite",
        apiKey,
        tools,
    });

    await agent.agentLoop([
        {
            role: "user",
            parts: [{ text: prompt }],
        },
    ]);
}

await main();
