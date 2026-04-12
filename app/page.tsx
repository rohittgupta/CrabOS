import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
  PricingTable
} from "@clerk/nextjs";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="landing-wrapper">
      <header className="landing-header">
        <div className="landing-header-inner">
          <div className="logo-container">
            <Link href="/">
              <span className="logo-text">CrabOS 🦀</span>
            </Link>
            <Show when="signed-in">
              <div className="nav-actions">
                <Link href="/dashboard">
                  <Button variant="ghost">Dashboard</Button>
                </Link>
                <UserButton />
              </div>
            </Show>

            <Show when="signed-out">
              <div className="nav-actions">
                <SignInButton />
                <SignUpButton />
              </div>
            </Show>
          </div>
        </div>
      </header>


      {/* Hero Section */}
      <section className="section-heading">
        <div className="text-center">
          <p>
            <span className="hero-subtitle">
              🦀 AI-Powered Productivity, On Autopilot
            </span>
          </p>
          <h1>
            Your Inbox. Your Calendar. <br />
            Handled Autonomously.
          </h1>

          <p className="hero-description">
            CrabOS reads, prioritizes, and responds to your emails — schedules
            meetings, extracts tasks, and keeps your day organized while you
            focus on what matters.
          </p>
          <div className="hero-buttons">
            <Link href="/sign-up">
              <Button size="lg" className="text-lg">
                Get Started Free
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button size="lg" variant="outline" className="text-lg">
                See How It Works
              </Button>
            </Link>
          </div>
        </div>
      </section>


      {/* Features Section */}
      <section className="section-heading">
        <h2>Everything You Need, Nothing You Don&apos;t</h2>
        <div className="features-grid">
          {[
            {
              key: "email-management",
              title: "Zero-Touch Email Processing",
              description:
                "Every 15 minutes, CrabOS scans your inbox, categorizes messages by priority, and drafts context-aware replies — so you never start from a blank page.",
            },
            {
              key: "task-extraction",
              title: "Auto-Generated Action Items",
              description:
                "Deadlines, follow-ups, and to-dos are pulled straight from your emails and turned into trackable tasks. Nothing slips through the cracks.",
            },
            {
              key: "calendar-intelligence",
              title: "Intelligent Calendar Sync",
              description:
                "Meetings, reminders, and time-sensitive events are automatically added to your calendar with conflict detection built in.",
            },
          ].map((feature) => (
            <Card key={feature.key} className="p-6">
              <CardHeader>
                <CardTitle className="text-xl text-foreground">
                  {feature.title}
                </CardTitle>
                <CardDescription className="text-base leading-relaxed text-white">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>


      {/* How It Works Section */}
      <section id="how-it-works" className="section-heading">
        <h2>How CrabOS Works</h2>
        <p className="hero-description max-w-2xl mx-auto mt-4 text-center">
          A completely autonomous loop that handles your digital tasks seamlessly.
        </p>
        <div className="features-grid mt-12 text-left">
          {[
            {
              step: "1",
              title: "Connect Your Accounts",
              description:
                "Securely link your Gmail and Google Calendar. CrabOS uses official integrations to ensure your data is safe and private.",
            },
            {
              step: "2",
              title: "Background Processing",
              description:
                "Every 15 minutes, our AI agent scans your unread inbox. It ignores spam and newsletters, focusing only on actionable emails.",
            },
            {
              step: "3",
              title: "Intelligent Extraction",
              description:
                "For priority emails, CrabOS instantly extracts concrete tasks, writes full draft replies, and proposes calendar schedules.",
            },
            {
              step: "4",
              title: "Review & Approve",
              description:
                "Head to your CrabOS Dashboard. You'll see tasks pre-created, calendar events teed up, and drafts ready to send.",
            },
          ].map((item) => (
            <Card key={item.step} className="p-6">
              <CardHeader>
                <div className="bg-primary/20 text-primary w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg mb-4">
                  {item.step}
                </div>
                <CardTitle className="text-xl text-foreground">
                  {item.title}
                </CardTitle>
                <CardDescription className="text-base leading-relaxed text-white">
                  {item.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>


      <section className="hero-section">
        <h2>One Plan. No Surprises.</h2>
        <PricingTable />
      </section>
    </div>
  );
}