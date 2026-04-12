import RunAgentButton from "@/components/agents/run-agent-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLatestAgentRun, getUnreadEmails, getUserIntegrations } from "@/db/queries";
import { auth } from "@clerk/nextjs/server";
import { CheckCircle2Icon, CircleIcon, ZapIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { getOrCreateUser } from "@/db/queries";
import { Progress } from "@/components/ui/progress";

export default async function Dashboard() {
    const { userId: clerkId } = await auth();
    if (!clerkId) redirect("/sign-in");

    const clerkUser = await currentUser();
    const email = clerkUser?.emailAddresses[0].emailAddress ?? "";
    const name = clerkUser?.fullName ?? "";
    const user = await getOrCreateUser(clerkId, email, name);


    const latestRun = await getLatestAgentRun(user.id);

    const userIntegrations = await getUserIntegrations(user.id);
    const gmailConnected = userIntegrations.some(
        (integration) => (integration.provider) === "gmail",
    );
    const googleCalenderConnected = userIntegrations.some(
        (integration) => (integration.provider) === "google_calendar",
    );

    const { has } = await auth();
    //check if user has pro plan
    const isPaidUser = has({ plan: "pro_plan" });

    const onboardingSteps = [
        {
            name: "Connect Gmail",
            completed: gmailConnected,
            href: "/settings",
        },
        {
            name: "Connect Google Calendar",
            completed: googleCalenderConnected,
            href: "/settings",
        },
        {
            name: "SUBSCRIBE TO ACTIVATE AGENT",
            completed: isPaidUser,
            href: "/settings",
        },
    ]

    const completedCount = onboardingSteps.filter((step) => step.completed).length;
    const progressPercent = Math.round((completedCount / onboardingSteps.length) * 100);

    const { emailsProcessed, draftsCreated, tasksCreated } =
        await getUnreadEmails(user.id);
    // const pendingTasks = await getPendingTasks(user.id);
    // const emailDrafts = await getEmailDrafts(user.id);

    return (
        <div className="page-wrapper">
            <div>
                <h1 className="page-title">Dashboard</h1>
                <p className="page-description">
                    Welcome to your's own AI Agents 🤖 </p>

                <div className="space-y-4">
                    {!user.onboardingCompleted && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Get Started</CardTitle>
                                <CardDescription>
                                    Complete these steps to activate your AI assistant
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="card-content-stack">
                                <div className="card-content-stack-sm">
                                    {onboardingSteps.map((step, index) => (
                                        <Link key={step.name} href={step.href}>
                                            <div className="onboarding-step">
                                                {step.completed ? (
                                                    <CheckCircle2Icon className="sidebar-icon text-primary" />
                                                ) : (
                                                    <CircleIcon className="sidebar-icon text-muted-foreground" />
                                                )}
                                                <span
                                                    className={
                                                        step.completed ? "onboarding-step-completed" : ""
                                                    }
                                                >
                                                    {index + 1}. {step.name}
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                                <Progress
                                    value={progressPercent}
                                    className="onboarding-progress"
                                />
                                <p className="status-label">
                                    {completedCount} of {onboardingSteps.length} steps complete
                                </p>
                            </CardContent>
                        </Card>
                    )}

                    <div className="stats-grid-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="card-title-with-icon">
                                    <ZapIcon className="sidebar-icon" />
                                    Agent Status
                                </CardTitle>
                                <CardDescription>
                                    Subscribe to use our autonomous CrabOS agents 🦀
                                </CardDescription>
                                <CardContent>
                                    <div className="card-content-stack">
                                        <div className="status-row">
                                            <span className="status-label">Status</span>
                                            <Badge variant="default" className="bg-primary">
                                                Ready
                                            </Badge>
                                        </div>
                                        <div className="status-row">
                                            <span className="status-label">Gmail</span>
                                            <Badge variant="default" className="bg-primary">
                                                Connected
                                            </Badge>
                                        </div>

                                        <RunAgentButton />
                                    </div>
                                </CardContent>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle className="card-title-with-icon">
                                    <ZapIcon className="sidebar-icon" />
                                    Last Agent Runtime
                                </CardTitle>
                                <CardDescription>
                                    {true ? "Most Recent" : "No Agent Run Yet"}
                                </CardDescription>
                                <CardContent>
                                    <div className="card-content-stack">
                                        {[
                                            {
                                                label: "Time",
                                                value: latestRun?.startedAt ?
                                                    new Date(latestRun.startedAt).toLocaleString() : "N/A",
                                            },
                                            {
                                                label: "Status",
                                                value: latestRun?.status || "N/A",
                                            }, {
                                                label: "Summary",
                                                value: latestRun?.summary || "N/A",
                                            },

                                        ]?.map((item) => (
                                            <div key={item.label} className="stat-row">
                                                <span className="status-label">{item.label}</span>
                                                <Badge variant="default" className="bg-primary">
                                                    {item.value}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </CardHeader>
                        </Card>
                    </div>
                    {/* Quick Stats */}
                    <div className="stats-grid-3">
                        {[
                            { label: "Unread Emails", value: emailsProcessed },
                            { label: "Drafts Created", value: draftsCreated },
                            { label: "Tasks Created", value: tasksCreated },
                        ].map((item) => (
                            <Card key={item.label}>
                                <CardHeader className="stat-card-header">
                                    <CardTitle className="stat-card-title">{item.label}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="stat-value">{item.value}</div>
                                    <p className="stat-card-subtitle">
                                        {item.value === 0 ? "No items" : "View all"}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
}