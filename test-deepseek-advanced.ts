/**
 * @author Ivaylo Borisov
 * @email ivaylo@borisov.eu
 * @facebook https://www.facebook.com/einsteineee/
 * @instagram https://www.instagram.com/iborisov93/
 */

import { deepseek } from "@inngest/ai/models";
import { createAgent } from "@inngest/agent-kit";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: ".env" });

async function testDeepSeekAdvanced() {
  console.log("🧪 Testing DeepSeek with code generation scenario...\n");

  const apiKey = process.env.DEEPSEEK_API_KEY;
  
  if (!apiKey) {
    console.error("❌ DEEPSEEK_API_KEY not found in environment variables");
    process.exit(1);
  }

  try {
    // Simulate the code agent scenario
    const codeAgent = createAgent({
      name: "code-agent-test",
      description: "An expert coding agent",
      system: `You are a senior software engineer. 
      When asked to create code, provide clean, working TypeScript/React code.
      Always respond in a helpful and professional manner.`,
      model: deepseek({
        model: "deepseek-chat",
        apiKey: apiKey,
        defaultParameters: {
          temperature: 0.1,
        },
      }),
    });

    console.log("🤖 Testing code generation capability...\n");
    console.log("💬 Request: 'Create a simple React button component with TypeScript'\n");

    const { output } = await codeAgent.run(
      "Create a simple React button component with TypeScript"
    );

    console.log("📥 Response received:\n");
    console.log("=" .repeat(60));
    
    if (Array.isArray(output)) {
      output.forEach((message, index) => {
        if (message.type === "text") {
          const content = typeof message.content === "string" 
            ? message.content 
            : Array.isArray(message.content)
            ? message.content.map(c => c.text || c).join("")
            : JSON.stringify(message.content);
          
          console.log(`\n📝 Response ${index + 1}:`);
          console.log("-".repeat(60));
          console.log(content);
          console.log("-".repeat(60));
        }
      });
    } else {
      console.log(JSON.stringify(output, null, 2));
    }

    console.log("\n" + "=".repeat(60));
    
    // Check if response contains code
    const responseText = Array.isArray(output) 
      ? output.map(m => m.type === "text" ? (typeof m.content === "string" ? m.content : "") : "").join("")
      : JSON.stringify(output);
    
    const hasCode = responseText.includes("export") || 
                   responseText.includes("function") || 
                   responseText.includes("const") ||
                   responseText.includes("interface") ||
                   responseText.includes("type");

    if (hasCode) {
      console.log("\n✅ Code generation test PASSED - Response contains code!");
    } else {
      console.log("\n⚠️  Code generation test - Response may not contain code");
    }

    console.log("\n✅ Advanced DeepSeek test completed!");

  } catch (error) {
    console.error("\n❌ Error testing DeepSeek:");
    console.error(error);
    
    if (error instanceof Error) {
      console.error("\nError details:");
      console.error(`- Message: ${error.message}`);
      if (error.stack) {
        console.error(`- Stack: ${error.stack.split('\n').slice(0, 5).join('\n')}`);
      }
    }
    
    process.exit(1);
  }
}

// Run the test
testDeepSeekAdvanced();

