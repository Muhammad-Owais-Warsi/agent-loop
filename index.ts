import { GoogleGenAI, Type } from "@google/genai";
import { tools, toolSchema } from "./tools";

const ai = new GoogleGenAI({
    apiKey: process.env.API,
});

async function processFunctionCalls(functionsToCall) {
    const results = [];

    for (const call of functionsToCall) {
        console.log("executing", call.name);

        const func = tools[call.name as keyof typeof tools];

        if (!func) {
            throw new Error(`Unknown tool: ${call.name}`);
        }

        // stop condition
        if (call.name === "finish_task") {
            return {
                finished: true,
                message: call.args.message,
            };
        }

        // console.log("args", call.args);

        const result = await func(call.args);

        results.push({
            name: call.name,
            result,
        });

        // console.log(result);
    }

    return results;
}

async function main() {
    let functionsToCall = [];
    const contents: any[] = [
        {
            role: "user",
            parts: [
                {
                    text: "write a short story in readme file",
                },
            ],
        },
    ];

    while (true) {
        const response = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents: contents,
            config: {
                tools: [
                    {
                        functionDeclarations: [...toolSchema],
                    },
                ],
            },
        });

        if (response.functionCalls && response.functionCalls.length > 0) {
            functionsToCall = response.functionCalls;
            console.log(response);
            const result = await processFunctionCalls(functionsToCall);

            if (result?.finished) {
                console.log("FINAL:");
                console.log(result.message);

                break;
            }

            contents.push({
                role: "model",
                parts: response?.candidates[0]?.content?.parts,
            });
            contents.push({
                role: "user",
                parts: result.map((item) => ({
                    functionResponse: {
                        name: item.name,
                        response: item.result,
                    },
                })),
            });
        } else {
            console.log("no function call");
            console.log(response.text);
        }
    }
}

await main();
