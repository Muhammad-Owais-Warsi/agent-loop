import fs from "fs/promises";
import path from "path";
import { Type } from "@google/genai/node";

const WORKSPACE = process.cwd();

const searchDirectory = {
    name: "search_directory",
    description: "Search the given directory.",
    parameters: {
        type: Type.OBJECT,
        properties: {
            name: {
                type: Type.STRING,
                description: "Name of the directory (relative to workspace).",
            },
        },
        required: [],
    },
};

const readFile = {
    name: "read_file",
    description: "Read the file at the given path.",
    parameters: {
        type: Type.OBJECT,
        properties: {
            path: {
                type: Type.STRING,
                description: "Path of the file (relative or absolute).",
            },
        },
        required: ["path"],
    },
};

const writeFile = {
    name: "write_file",
    description: "Write content to a file at the given path.",
    parameters: {
        type: Type.OBJECT,
        properties: {
            path: {
                type: Type.STRING,
                description: "Path of the file (relative or absolute).",
            },
            content: {
                type: Type.STRING,
                description: "Content to write into the file.",
            },
        },
        required: ["path", "content"],
    },
};

const getCwd = {
    name: "get_cwd",
    description: "Get current working directory.",
    parameters: {
        type: Type.OBJECT,
        properties: {},
    },
};

const finishTask = {
    name: "finish_task",
    description: "Signal that the task is completed and return final response.",
    parameters: {
        type: Type.OBJECT,
        properties: {
            message: {
                type: Type.STRING,
                description: "Final response to the user.",
            },
        },
        required: ["message"],
    },
};

function resolvePath(inputPath?: string) {
    if (!inputPath || inputPath === ".") {
        return WORKSPACE;
    }

    if (path.isAbsolute(inputPath)) {
        return inputPath;
    }

    return path.join(WORKSPACE, inputPath);
}

type SearchDirArgs = { name?: string };
type ReadFileArgs = { path: string };
type WriteFileArgs = { path: string; content: string };
type FinishTaskArgs = { message: string };

async function search_directory({ name }: SearchDirArgs) {
    const dir = resolvePath(name);
    const files = await fs.readdir(dir);

    return {
        directory: dir,
        files,
    };
}

async function read_file({ path: filePath }: ReadFileArgs) {
    const fullPath = resolvePath(filePath);
    const content = await fs.readFile(fullPath, "utf-8");

    return {
        path: fullPath,
        content,
    };
}

async function write_file({ path: filePath, content }: WriteFileArgs) {
    const fullPath = resolvePath(filePath);

    await fs.writeFile(fullPath, content, "utf-8");

    return {
        success: true,
        message: `File written at ${fullPath}`,
    };
}

async function get_cwd() {
    return {
        cwd: process.cwd(),
    };
}

async function finish_task({ message }: FinishTaskArgs) {
    return {
        done: true,
        message,
    };
}

export const toolSchema = [
    searchDirectory,
    readFile,
    writeFile,
    getCwd,
    finishTask,
];

export const tools = {
    search_directory,
    read_file,
    write_file,
    get_cwd,
    finish_task,
};

export type ToolDeclaration = {
    name: string;
    description: string;
    parameters?: {
        type: Type.OBJECT;
        properties: Record<
            string,
            {
                type: Type.OBJECT;
                description?: string;
            }
        >;
        required?: string[];
    };
};

export interface Tool<TArgs = any, TResult = any> {
    declaration: ToolDeclaration;
    func: (args: TArgs) => Promise<TResult>;
}

export const newTools = [
    {
        declaration: searchDirectory,
        func: search_directory,
    },
    {
        declaration: readFile,
        func: read_file,
    },
    {
        declaration: writeFile,
        func: write_file,
    },
    {
        declaration: getCwd,
        func: get_cwd,
    },
    {
        declaration: finishTask,
        func: finish_task,
    },
] satisfies Tool<any, any>[];
