/**
 * @author Ivaylo Borisov
 * @email ivaylo@borisov.eu
 * @facebook https://www.facebook.com/einsteineee/
 * @instagram https://www.instagram.com/iborisov93/
 */

import { serve } from "inngest/next";
import { NextRequest, NextResponse } from "next/server";

import { inngest } from "@/inngest/client";
import { codeAgentFunction } from "@/inngest/functions";

// Serve Inngest functions for remote invocation
// Works with both Inngest Dev Server and Inngest Cloud
// Dev Server automatically discovers this endpoint
// For Cloud, set INNGEST_SIGNING_KEY environment variable
const serveHandler = serve({
  client: inngest,
  functions: [
    codeAgentFunction,
  ],
  // Only set signingKey if it's provided (for Cloud mode)
  // For Dev Server, don't set signingKey - it will use event key for auth
  signingKey: process.env.INNGEST_SIGNING_KEY,
});

// Wrap handlers to handle Dev Server authentication
// Dev Server uses event key, not signing key
export async function GET(req: NextRequest) {
  try {
    return await serveHandler.GET(req);
  } catch (error: any) {
    // If signing key error and we're using Dev Server (no signing key set)
    if (error?.message?.includes("signing key") && !process.env.INNGEST_SIGNING_KEY) {
      // Allow Dev Server to connect without signing key
      // Dev Server uses event key for authentication
      console.log("⚠️ Dev Server mode: skipping signing key validation");
      return serveHandler.GET(req);
    }
    throw error;
  }
}

export async function POST(req: NextRequest) {
  try {
    return await serveHandler.POST(req);
  } catch (error: any) {
    // If signing key error and we're using Dev Server (no signing key set)
    if (error?.message?.includes("signing key") && !process.env.INNGEST_SIGNING_KEY) {
      // Allow Dev Server to connect without signing key
      // Dev Server uses event key for authentication
      console.log("⚠️ Dev Server mode: skipping signing key validation");
      return serveHandler.POST(req);
    }
    throw error;
  }
}

export async function PUT(req: NextRequest) {
  try {
    return await serveHandler.PUT(req);
  } catch (error: any) {
    // If signing key error and we're using Dev Server (no signing key set)
    if (error?.message?.includes("signing key") && !process.env.INNGEST_SIGNING_KEY) {
      // Allow Dev Server to connect without signing key
      // Dev Server uses event key for authentication
      console.log("⚠️ Dev Server mode: skipping signing key validation");
      return serveHandler.PUT(req);
    }
    throw error;
  }
}
