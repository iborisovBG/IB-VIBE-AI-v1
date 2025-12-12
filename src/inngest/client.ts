/**
 * @author Ivaylo Borisov
 * @email ivaylo@borisov.eu
 * @facebook https://www.facebook.com/einsteineee/
 * @instagram https://www.instagram.com/iborisov93/
 */

import { Inngest } from "inngest";

// Create a client to send and receive events
// When using Inngest Dev Server, it automatically discovers and connects
// When using Inngest Cloud, configure INNGEST_SIGNING_KEY
export const inngest = new Inngest({ 
  id: "ib-vibe-ai-development",
  // Event key for sending events (Dev Server uses this to authenticate)
  eventKey: process.env.INNGEST_EVENT_KEY,
});
