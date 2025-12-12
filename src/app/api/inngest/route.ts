/**
 * @author Ivaylo Borisov
 * @email ivaylo@borisov.eu
 * @facebook https://www.facebook.com/einsteineee/
 * @instagram https://www.instagram.com/iborisov93/
 */

import { serve } from "inngest/next";

import { inngest } from "@/inngest/client";
import { codeAgentFunction } from "@/inngest/functions";

// Serve Inngest functions for remote invocation
// Works with both Inngest Dev Server and Inngest Cloud
// Dev Server automatically discovers this endpoint
// For Cloud, set INNGEST_SIGNING_KEY environment variable
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    codeAgentFunction,
  ],
  // Don't set signingKey - let Inngest handle it automatically
  // Dev Server will use event key, Cloud will require signing key
});
