import { GeminiLayer } from "./ai";

type State =
    | { kind: "INIT"; cycle: number }
    | { kind: "MODEL_PENDING"; cycle: number }
    | { kind: "MODEL_OUTPUT"; cycle: number; response: any }
    | { kind: "TOOL_PENDING"; cycle: number; calls: ToolCall[] }
    | { kind: "TOOL_OUTPUT"; cycle: number; results: ToolResult[] }
    | { kind: "COMPLETED"; cycle: number; final: string; reason: StopReason }
    | { kind: "FAILED"; cycle: number; error: string; reason: StopReason };

// type ModelEvent =
//     | { type: "TOOL_CALLS"; calls: ToolCall[] }
//     | { type: "FINAL_TEXT"; text: string }
//     | { type: "EMPTY_RESPONSE" }
//     | { type: "MODEL_ERROR"; error: string };

interface Conversation {
    role: "user" | "model";
    message: string;
}

const MAX_CYCLES = 10;

class Agent {
    conversation: Conversation[];
    states: State[];
    cycles: number;
    maxCycles: number;
    ai: any;
    model: string;
    tools;

    constructor(config: { model: string; apiKey: string; maxCycles?: number }) {
        this.ai = new GeminiLayer({
            apikey: config.apiKey,
        });
        this.maxCycles = config.maxCycles ?? MAX_CYCLES;
        this.model = config.model;
        this.cycles = 0;
        this.states = [];
        this.conversation = [];
    }

    async agentLoop(conversation: Conversation | Conversation[], tools: any) {
        while (this.cycles <= this.maxCycles) {
            const response = await this.ai.model.generateContent({
                model: this.model,
                contents: conversation,
                config: {
                    tools: [
                        {
                            functionDeclaration: [...tools],
                        },
                    ],
                },
            });
        }
    }
}
