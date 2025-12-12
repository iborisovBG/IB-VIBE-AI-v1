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

async function testDeepSeek() {
  console.log("🧪 Testing DeepSeek API...\n");

  const apiKey = process.env.DEEPSEEK_API_KEY;
  
  if (!apiKey) {
    console.error("❌ DEEPSEEK_API_KEY not found in environment variables");
    process.exit(1);
  }

  console.log("✅ API Key found");
  console.log(`📝 API Key: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}\n`);

  try {
    // Create a simple test agent with DeepSeek
    const testAgent = createAgent({
      name: "test-agent",
      description: "A simple test agent",
      system: "You are a helpful assistant. Respond concisely.",
      model: deepseek({
        model: "deepseek-chat",
        apiKey: apiKey,
        defaultParameters: {
          temperature: 0.7,
        },
      }),
    });

    console.log("🤖 Sending test message to DeepSeek...\n");
    console.log("💬 Question: 'Say hello in Bulgarian and tell me what 2+2 equals'\n");

    const { output } = await testAgent.run(
      "Say hello in Bulgarian and tell me what 2+2 equals"
    );

    console.log("📥 Response received:\n");
    console.log("=" .repeat(50));
    
    if (Array.isArray(output)) {
      output.forEach((message, index) => {
        if (message.type === "text") {
          const content = typeof message.content === "string" 
            ? message.content 
            : Array.isArray(message.content)
            ? message.content.map(c => c.text || c).join("")
            : JSON.stringify(message.content);
          
          console.log(`\nMessage ${index + 1}:`);
          console.log(content);
        }
      });
    } else {
      console.log(JSON.stringify(output, null, 2));
    }

    console.log("\n" + "=".repeat(50));
    console.log("\n✅ DeepSeek test completed successfully!");

  } catch (error) {
    console.error("\n❌ Error testing DeepSeek:");
    console.error(error);
    
    if (error instanceof Error) {
      console.error("\nError details:");
      console.error(`- Message: ${error.message}`);
      console.error(`- Stack: ${error.stack}`);
    }
    
    process.exit(1);
  }
}

// Run the test
testDeepSeek();

