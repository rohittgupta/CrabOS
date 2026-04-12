import { completeAgentRun, createAgentRun, createTask } from "@/db/queries";
import { getCalendarClient, getGmailClient } from "./google-client";
import { createDraft, fetchUnreadEmails, markAsRead } from "./agents/gmail";
import {
  CalendarEvent,
  createCalendarEvent,
  fetchUpcomingEvents,
} from "./agents/calender";
import { ActionLogEntry } from "@/db/schema";
import { anaylzeWithAI } from "./agents/process-email";

export async function runAgent(userId: string) {
  const startTime = Date.now();
  const agentRun = await createAgentRun(userId);

  try {
    //1 create agent run by user id

    if (!agentRun) {
      return { message: "Failed to create agent run" };
    }
    // get gmail client
    const gmailClient = await getGmailClient(userId);
    if (!gmailClient) {
      const run = await completeAgentRun(agentRun.id, {
        status: "failed",
        summary: "Failed to get gmail client",
        actionsLog: [],
        emailsProcessed: 0,
        tasksCreated: 0,
        draftsCreated: 0,
        errorMessage: "Failed to get gmail client",
        durationMs: Date.now() - startTime,
      });
      return {
        runId: run.id,
        status: "failed" as const,
        summary: "Gmail not connected",
      };
    }

    //fetch unread emails
    const emails = await fetchUnreadEmails(gmailClient, 10);
    if (emails.length === 0) {
      const run = await completeAgentRun(agentRun.id, {
        status: "success",
        summary: "No unread emails found",
        actionsLog: [],
        emailsProcessed: 0,
        tasksCreated: 0,
        draftsCreated: 0,
        durationMs: Date.now() - startTime,
      });
      return {
        runId: run.id,
        status: "success" as const,
        summary: "No unread emails found to process",
      };
    }

    //fetch calender events if connected.
    const calenderClient = await getCalendarClient(userId);

    let upcomingEvents: CalendarEvent[] = [];
    if (calenderClient) {
      try {
        upcomingEvents = await fetchUpcomingEvents(calenderClient, 24);
      } catch (error) {
        console.log("Failed to fetch calender events", error);
      }
    }

    //process each emails with ai as needec..
    const actionsLog: ActionLogEntry[] = [];
    let totalTasksCreated = 0;
    let totalDraftsCreated = 0;
    let totalEventsCreated = 0;
    const results = await Promise.allSettled(
      emails.map(async (email) => {
        try {
          const analysis = await anaylzeWithAI(email, upcomingEvents);
          //craete tasks from actions items.
          let emailTasksCreated = 0;

          for (const item of analysis.actionItems) {
            const task = await createTask({
              userId,
              title: item.title,
              description: item.description,
              priority: analysis.priority,
              dueDate: item.dueDate ? new Date(item.dueDate) : null,
              createdByAgent: true,
            });
            if (task) {
              emailTasksCreated++;
            }
          }

          //create gmail drafts if reply needed..
          let draftCreated = 0;
          if (analysis.needsReply && analysis.draftReply) {
            await createDraft(
              gmailClient,
              email.from,
              email.subject,
              analysis.draftReply,
              email.threadId,
            );
            draftCreated = 1;
          }

          // create calender events same
          let emailEventsCreated = 0;
          if (calenderClient && analysis.calendarEvents?.length > 0) {
            for (const event of analysis.calendarEvents) {
              try {
                await createCalendarEvent(calenderClient, event);
                emailEventsCreated++;
              } catch (error) {
                console.error(
                  `[Agent] Failed to create calendar event: "${error}":`,
                  error,
                );
              }
            }
          }

          // mark email as read
          await markAsRead(gmailClient, email.id);
          return {
            emailId: email.id,
            subject: email.subject,
            from: email.from,
            date: email.date,
            status: "success",
            summary: analysis.summary,
            priority: analysis.priority,
            category: analysis.category,
            needsReply: analysis.needsReply,
            draftReply: analysis.draftReply,
            actionItems: analysis.actionItems,
            calendarEvents: analysis.calendarEvents,
            tasksCreated: emailTasksCreated,
            draftCreated: draftCreated,
            eventsCreated: emailEventsCreated,
          };
        } catch (error) {
          console.log("Failed to process email", error);
          return {
            emailId: email.id,
            subject: email.subject,
            from: email.from,
            date: email.date,
            status: "error",
            error: error instanceof Error ? error.message : "Unknown error",
          };
        }
      }),
    );

    //aggreagate th result
    for (const result of results) {
      if (result.status === "fulfilled") {
        const entry = result.value;
        actionsLog.push({
          emailId: entry.emailId,
          subject: entry.subject,
          from: entry.from,
          date: entry.date,
          status: entry.status as "success" | "error",
          summary: entry.summary,
          priority: entry.priority,
          category: entry.category,
          needsReply: entry.needsReply,
          draftReply: entry.draftReply,
          actionItems: entry.actionItems,
          tasksCreated: entry.tasksCreated,
          draftCreated: (entry.draftCreated ?? 0) > 0,
          eventsCreated: entry.eventsCreated,
        });
        if (entry.status === "success") {
          totalTasksCreated += entry.tasksCreated ?? 0;
          totalDraftsCreated += entry.draftCreated ? 1 : 0;
          totalEventsCreated += entry.eventsCreated ?? 0;
        }
      }
    }

    const successCount = actionsLog.filter(
      (entry) => entry.status === "success",
    ).length;
    const errorCount = actionsLog.filter(
      (entry) => entry.status === "error",
    ).length;
    const overallStatus = successCount > 0 ? "success" : "failed";

    const summary = [
      `Processed ${successCount} email${successCount !== 1 ? "s" : ""}`,
      totalTasksCreated > 0
        ? `created ${totalTasksCreated} task${totalTasksCreated !== 1 ? "s" : ""}`
        : null,
      totalDraftsCreated > 0
        ? `drafted ${totalDraftsCreated} repl${totalDraftsCreated !== 1 ? "ies" : "y"}`
        : null,
      totalEventsCreated > 0
        ? `created ${totalEventsCreated} calendar event${totalEventsCreated !== 1 ? "s" : ""}`
        : null,
      errorCount > 0
        ? `${errorCount} error${errorCount !== 1 ? "s" : ""}`
        : null,
      upcomingEvents.length > 0
        ? `${upcomingEvents.length} upcoming event${upcomingEvents.length !== 1 ? "s" : ""}`
        : null,
    ]
      .filter(Boolean)
      .join(", ");

    // log completd agent run
    const run = await completeAgentRun(agentRun.id, {
      status: overallStatus,
      summary: summary,
      actionsLog: actionsLog,
      emailsProcessed: successCount,
      tasksCreated: totalTasksCreated,
      draftsCreated: totalDraftsCreated,
      durationMs: Date.now() - startTime,
      errorMessage:
        errorCount > 0
          ? `1${errorCount} email(s) failed to process
 `
          : undefined,
    });

    //and resturn result
    return {
      runId: run.id,
      status: overallStatus,
      summary,
    };
  } catch (error) {
    console.error("Agent run error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    const run = await completeAgentRun(agentRun.id, {
      status: "failed",
      summary: "Agent run failed",
      actionsLog: [],
      emailsProcessed: 0,
      tasksCreated: 0,
      draftsCreated: 0,
      durationMs: Date.now() - startTime,
    });
    return {
      runId: run.id,
      status: "failed",
      summary: errorMessage,
    };
  }
}
