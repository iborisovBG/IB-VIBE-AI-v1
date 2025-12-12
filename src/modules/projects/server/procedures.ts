/**
 * @author Ivaylo Borisov
 * @email ivaylo@borisov.eu
 * @facebook https://www.facebook.com/einsteineee/
 * @instagram https://www.instagram.com/iborisov93/
 */

import { z } from "zod";
import { generateSlug } from "random-word-slugs";

import { prisma } from "@/lib/db";
import { TRPCError } from "@trpc/server";
import { inngest } from "@/inngest/client";
import { consumeCredits } from "@/lib/usage";
import { protectedProcedure, createTRPCRouter } from "@/trpc/init";

export const projectsRouter = createTRPCRouter({
  getOne: protectedProcedure
    .input(z.object({
      id: z.string().min(1, { message: "Id is required" }),
    }))
    .query(async ({ input, ctx }) => {
      const existingProject = await prisma.project.findUnique({
        where: {
          id: input.id,
          userId: ctx.auth.userId,
        },
      });

      if (!existingProject) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }

      return existingProject;
    }),
  getMany: protectedProcedure
    .query(async ({ ctx }) => {
      const projects = await prisma.project.findMany({
        where: {
          userId: ctx.auth.userId,
        },
        orderBy: {
          updatedAt: "desc",
        },
      });

      return projects;
    }),
  create: protectedProcedure
    .input(
      z.object({
        value: z.string()
          .min(1, { message: "Value is required" })
          .max(10000, { message: "Value is too long" })
      }),
    )
    .mutation(async ({ input, ctx }) => {
      try {
        await consumeCredits();
      } catch (error) {
        console.error("❌ Error consuming credits:", error);
        // Check if it's a rate limit error
        if (error && typeof error === "object" && "remainingPoints" in error && error.remainingPoints === 0) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: "You have run out of credits"
          });
        }
        // For other errors, log and throw a generic error
        throw new TRPCError({ 
          code: "INTERNAL_SERVER_ERROR", 
          message: "Failed to process request. Please try again." 
        });
      }

      let createdProject;
      try {
        createdProject = await prisma.project.create({
          data: {
            userId: ctx.auth.userId,
            name: generateSlug(2, {
              format: "kebab",
            }),
            messages: {
              create: {
                content: input.value,
                role: "USER",
                type: "RESULT",
              }
            }
          }
        });
      } catch (error) {
        console.error("❌ Error creating project:", error);
        throw new TRPCError({ 
          code: "INTERNAL_SERVER_ERROR", 
          message: "Failed to create project. Please try again." 
        });
      }

      console.log("📤 Sending event to Inngest:", {
        name: "code-agent/run",
        projectId: createdProject.id,
        hasEventKey: !!process.env.INNGEST_EVENT_KEY,
      });

      try {
        const result = await inngest.send({
          name: "code-agent/run",
          data: {
            value: input.value,
            projectId: createdProject.id,
          },
        });
        console.log("✅ Event sent successfully:", result);
      } catch (error) {
        console.error("❌ Failed to send event to Inngest:", error);
        // Don't fail the request if Inngest fails - the project is already created
        // Log the error but return the project anyway
        console.warn("⚠️ Project created but Inngest event failed. Project ID:", createdProject.id);
      }

      return createdProject;
    }),
});
