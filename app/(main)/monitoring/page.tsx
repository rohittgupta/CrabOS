import { EmailDetail } from "@/components/agents/email-detail";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAgentRuns, getOrCreateUser } from "@/db/queries";
import { auth, currentUser } from "@clerk/nextjs/server";
import { AlertCircleIcon, FileTextIcon, ListTodoIcon, MailIcon } from "lucide-react";
import { redirect } from "next/navigation";


export default async function MonitoringPage() {

    const { userId: clerkId } = await auth();
    if (!clerkId) redirect("/sign-in");

    const clerkUser = await currentUser();
    const email = clerkUser?.emailAddresses[0].emailAddress ?? "";
    const name = clerkUser?.fullName ?? "";
    const user = await getOrCreateUser(clerkId, email, name);

    const runs = await getAgentRuns(user.id);

    const processedEmails = [];
    for(const run of runs){
        const log = run.actionsLog ?? [];
        for(const entry of log){
            if(entry.emailId){
                processedEmails.push({
                    ...entry,
                    processedAt: run.startedAt,
                });
            }
        }
    }

    const highPriority = processedEmails.filter(
        (email) => email.priority === "high",
    ).length;

    const totalTasks = processedEmails.reduce(
        (acc, email) => acc + (email.tasksCreated ?? 0), 0, 
    );

    const totalDrafts = processedEmails.filter(
        (email) => email.draftCreated,
    ).length;

    const totalProcessed = processedEmails.length;


    return (
        <div className="page-wrapper">
            <div>
                <h1 className="page-title">Monitoring Page</h1>
                <p className="page-description">
                    Monitor your AI agents Works with analysis</p>
            </div>
            <div className="stats-grid-4">
                {[
                    {
                        label: "Processed Emails",
                        value: totalProcessed,
                        icon: MailIcon
                    },
                    {
                        label: "High level Priority Emails",
                        value: highPriority,
                        icon: AlertCircleIcon,
                    },
                    {
                        label: "Drafts Created",
                        value: totalDrafts,
                        icon: FileTextIcon
                    },
                    {
                        label: "Tasks Extracted",
                        value: totalTasks,
                        icon: ListTodoIcon
                    },
                ].map(({label, value, icon: Icon}) => (
                    <Card key={label}>
                        <CardHeader className="stat-card-header">
                            <CardTitle className="text-sm font-medium">{label}</CardTitle>
                            <Icon className="stat-icon" />
                        </CardHeader>
                        <CardContent>
                            <div className="stat-value">{value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>
            <div className="space-y-3">
                {processedEmails.map((email, idx) => (
                    <EmailDetail key = {`${email.emailId}-${idx}`} email = {email} />
                ))}
            </div>
        </div>
    );
}