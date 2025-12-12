/**
 * @author Ivaylo Borisov
 * @email ivaylo@borisov.eu
 * @facebook https://www.facebook.com/einsteineee/
 * @instagram https://www.instagram.com/iborisov93/
 */

import { z } from "zod";
import { Sandbox } from "@e2b/code-interpreter";
import { createAgent, createTool, createNetwork, type Tool, type Message, createState } from "@inngest/agent-kit";
import { deepseek } from "@inngest/ai/models";

import { prisma } from "@/lib/db";
import { FRAGMENT_TITLE_PROMPT, PROMPT, RESPONSE_PROMPT } from "@/prompt";

import { inngest } from "./client";
import { SANDBOX_TIMEOUT } from "./types";
import { getSandbox, lastAssistantTextMessageContent, parseAgentOutput } from "./utils";

interface AgentState {
  summary: string;
  files: { [path: string]: string };
};

export const codeAgentFunction = inngest.createFunction(
  { id: "code-agent" },
  { event: "code-agent/run" },
  async ({ event, step }) => {
    console.log("🚀 Code agent function started", { projectId: event.data.projectId });
    
    // Check if DeepSeek API key is available
    if (!process.env.DEEPSEEK_API_KEY) {
      console.error("❌ DEEPSEEK_API_KEY is not set");
      await step.run("save-error", async () => {
        return await prisma.message.create({
          data: {
            projectId: event.data.projectId,
            content: "Configuration error: DeepSeek API key is missing. Please check your environment variables.",
            role: "ASSISTANT",
            type: "ERROR",
          },
        });
      });
      return { error: "DEEPSEEK_API_KEY not configured" };
    }

    const sandboxId = await step.run("get-sandbox-id", async () => {
      console.log("📦 Creating E2B sandbox...");
      try {
        const sandbox = await Sandbox.create("ib-vibe-ai-new");
        await sandbox.setTimeout(SANDBOX_TIMEOUT);
        console.log("✅ Sandbox created:", sandbox.sandboxId);
        return sandbox.sandboxId;
      } catch (error) {
        console.error("❌ Failed to create sandbox:", error);
        throw error;
      }
    });

    const previousMessages = await step.run("get-previous-messages", async () => {
      const formattedMessages: Message[] = [];

      const messages = await prisma.message.findMany({
        where: {
          projectId: event.data.projectId,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
      });

      for (const message of messages) {
        formattedMessages.push({
          type: "text",
          role: message.role === "ASSISTANT" ? "assistant" : "user",
          content: message.content,
        })
      }

      return formattedMessages.reverse();
    });

    const state = createState<AgentState>(
      {
        summary: "",
        files: {},
      },
      {
        messages: previousMessages,
      },
    );

    const codeAgent = createAgent<AgentState>({
      name: "code-agent",
      description: "An expert coding agent",
      system: PROMPT,
      model: deepseek({ 
        model: "deepseek-coder", // Using DeepSeek Coder - specialized for code generation
        apiKey: process.env.DEEPSEEK_API_KEY,
        defaultParameters: {
          temperature: 0.1,
        },
      }),
      tools: [
        createTool({
          name: "terminal",
          description: "Use the terminal to run commands",
          parameters: z.object({
            command: z.string(),
          }),
          handler: async ({ command }, { step }) => {
            return await step?.run("terminal", async () => {
              const buffers = { stdout: "", stderr: "" };

              try {
                const sandbox = await getSandbox(sandboxId);
                const result = await sandbox.commands.run(command, {
                  onStdout: (data: string) => {
                    buffers.stdout += data;
                  },
                  onStderr: (data: string) => {
                    buffers.stderr += data;
                  }
                });
                return result.stdout;
              } catch (e) {
                console.error(
                  `Command failed: ${e} \nstdout: ${buffers.stdout}\nstderror: ${buffers.stderr}`,
                );
                return `Command failed: ${e} \nstdout: ${buffers.stdout}\nstderr: ${buffers.stderr}`;
              }
            });
          },
        }),
        createTool({
          name: "createOrUpdateFiles",
          description: "Create or update files in the sandbox",
          parameters: z.object({
            files: z.array(
              z.object({
                path: z.string(),
                content: z.string(),
              }),
            ),
          }),
          handler: async (
            { files },
            { step, network }: Tool.Options<AgentState>
          ) => {
            const newFiles = await step?.run("createOrUpdateFiles", async () => {
              try {
                const updatedFiles = network.state.data.files || {};
                const sandbox = await getSandbox(sandboxId);
                for (const file of files) {
                  await sandbox.files.write(file.path, file.content);
                  updatedFiles[file.path] = file.content;
                }

                return updatedFiles;
              } catch (e) {
                return "Error: " + e;
              }
            });

            if (typeof newFiles === "object") {
              network.state.data.files = newFiles;
            }
          }
        }),
        createTool({
          name: "readFiles",
          description: "Read files from the sandbox",
          parameters: z.object({
            files: z.array(z.string()),
          }),
          handler: async ({ files }, { step }) => {
            return await step?.run("readFiles", async () => {
              try {
                const sandbox = await getSandbox(sandboxId);
                const contents = [];
                for (const file of files) {
                  const content = await sandbox.files.read(file);
                  contents.push({ path: file, content });
                }
                return JSON.stringify(contents);
              } catch (e) {
                return "Error: " + e;
              }
            })
          },
        })
      ],
      lifecycle: {
        onResponse: async ({ result, network }) => {
          const lastAssistantMessageText =
            lastAssistantTextMessageContent(result);

          if (lastAssistantMessageText && network) {
            if (lastAssistantMessageText.includes("<task_summary>")) {
              network.state.data.summary = lastAssistantMessageText;
            }
          }

          return result;
        },
      },
    });

    const network = createNetwork<AgentState>({
      name: "coding-agent-network",
      agents: [codeAgent],
      maxIter: 15,
      defaultState: state,
      router: async ({ network }) => {
        const summary = network.state.data.summary;

        if (summary) {
          return;
        }

        return codeAgent;
      },
    });

    console.log("🤖 Running code agent network...");
    let result;
    try {
      result = await network.run(event.data.value, { state });
      console.log("✅ Network run completed", { 
        hasSummary: !!result.state.data.summary,
        filesCount: Object.keys(result.state.data.files || {}).length 
      });
    } catch (error) {
      console.error("❌ Network run failed:", error);
      await step.run("save-error", async () => {
        return await prisma.message.create({
          data: {
            projectId: event.data.projectId,
            content: `Error during code generation: ${error instanceof Error ? error.message : "Unknown error"}`,
            role: "ASSISTANT",
            type: "ERROR",
          },
        });
      });
      throw error;
    }

    console.log("📝 Generating fragment title and response...");
    const fragmentTitleGenerator = createAgent({
      name: "fragment-title-generator",
      description: "A fragment title generator",
      system: FRAGMENT_TITLE_PROMPT,
      model: deepseek({ 
        model: "deepseek-chat",
        apiKey: process.env.DEEPSEEK_API_KEY,
      }),
    })

    const responseGenerator = createAgent({
      name: "response-generator",
      description: "A response generator",
      system: RESPONSE_PROMPT,
      model: deepseek({ 
        model: "deepseek-chat",
        apiKey: process.env.DEEPSEEK_API_KEY,
      }),
    });

    let fragmentTitleOuput, responseOutput;
    try {
      console.log("🔤 Generating fragment title...");
      const titleResult = await fragmentTitleGenerator.run(result.state.data.summary);
      fragmentTitleOuput = titleResult.output;
      console.log("✅ Fragment title generated");

      console.log("💬 Generating response...");
      const responseResult = await responseGenerator.run(result.state.data.summary);
      responseOutput = responseResult.output;
      console.log("✅ Response generated");
    } catch (error) {
      console.error("❌ Failed to generate title/response:", error);
      await step.run("save-error", async () => {
        return await prisma.message.create({
          data: {
            projectId: event.data.projectId,
            content: `Error generating response: ${error instanceof Error ? error.message : "Unknown error"}`,
            role: "ASSISTANT",
            type: "ERROR",
          },
        });
      });
      throw error;
    }

    const isError =
      !result.state.data.summary ||
      Object.keys(result.state.data.files || {}).length === 0;

    const sandboxUrl = await step.run("get-sandbox-url", async () => {
      const sandbox = await getSandbox(sandboxId);
      const host = sandbox.getHost(3000);
      return `https://${host}`;
    });

    await step.run("save-result", async () => {
      if (isError) {
        console.error("❌ Error detected - no summary or files generated");
        console.error("Summary:", result.state.data.summary);
        console.error("Files:", Object.keys(result.state.data.files || {}));
        return await prisma.message.create({
          data: {
            projectId: event.data.projectId,
            content: "Something went wrong. Please try again.",
            role: "ASSISTANT",
            type: "ERROR",
          },
        });
      }

      console.log("💾 Saving result to database...");
      const parsedContent = parseAgentOutput(responseOutput);
      const parsedTitle = parseAgentOutput(fragmentTitleOuput);
      
      console.log("📄 Content length:", parsedContent.length);
      console.log("🏷️  Title:", parsedTitle);
      console.log("📁 Files:", Object.keys(result.state.data.files).length);

      const savedMessage = await prisma.message.create({
        data: {
          projectId: event.data.projectId,
          content: parsedContent,
          role: "ASSISTANT",
          type: "RESULT",
          fragment: {
            create: {
              sandboxUrl: sandboxUrl,
              title: parsedTitle,
              files: result.state.data.files,
            },
          },
        },
      });

      console.log("✅ Result saved successfully:", savedMessage.id);
      return savedMessage;
    });

    return { 
      url: sandboxUrl,
      title: "Fragment",
      files: result.state.data.files,
      summary: result.state.data.summary,
    };
  },
);
