import { Agent } from "./agent";
import { tools } from "./tools";

type CliContent = {
    role: "user" | "model";
    parts: Array<{ text: string }>;
};

function getPromptFromCli(): string {
    const cliPrompt = process.argv.slice(2).join(" ").trim();
    if (cliPrompt) return cliPrompt;

    return "Say hello and call finish_task";
}

async function main() {
    console.log("[index] starting agent run...");

    const apiKey = process.env.API;
    if (!apiKey) {
        throw new Error("Missing API env var. Set API before running.");
    }

    const prompt = getPromptFromCli();
    console.log("[index] prompt:", prompt);

    const contents: CliContent[] = [
        {
            role: "user",
            parts: [{ text: prompt }],
        },
    ];

    const agent = new Agent({
        model: "gemini-3.1-flash-lite",
        apiKey,
        tools,
    });

    console.log("[index] invoking agent loop");
    await agent.agentLoop(contents);
    console.log("[index] agent loop finished");
}

await main();
