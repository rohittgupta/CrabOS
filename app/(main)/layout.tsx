import { auth, currentUser, } from "@clerk/nextjs/server";
import { Divide } from "lucide-react";
import { redirect } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ZapIcon } from "lucide-react";
import { getOrCreateUser } from "@/db/queries";

export default async function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    //check if user is authenticated
    const { userId, has } = await auth();
    if (!userId) {
        redirect("/sign-in");
    }

    //if not redirec to login page
    //if authenticated , show children
    const clerkUser = await currentUser();
    const email = clerkUser?.emailAddresses[0].emailAddress ?? "";
    const name = clerkUser?.fullName ?? "";


    //getting the user form db or create the user in db
    const user = await getOrCreateUser(userId, email, name);

    //ispaid user then show pro plan else free

    const isPaidUser = has({
        plan:
            "pro_plan"
    });

    const navItems = [
        {
            label: "Dashboard",
            href: "/dashboard",
            icon: "🏠",
        },
        {
            label: "Monitoring",
            href: "/monitoring",
            icon: "📊",
        },
        {
            label: "Settings",
            href: "/settings",
            icon: "⚙️",
        },
    ];

    return (
        <div className="layout-wrapper">
            <aside className="sidebar-container">
                <div className="sidebar-inner">
                    <div className="logo-container">
                        <Link href="/">
                            <span className="logo-text">CrabOS</span>
                        </Link>
                    </div>
                    <nav className="sidebar-nav">
                        {navItems.map((item) => (
                            <Link href={item.href} key={item.label}>
                                <Button variant="ghost" className="sidebar-nav-button">
                                    <span className="sidebar-icon">{item.icon}</span>
                                    {item.label}
                                </Button>
                            </Link>
                        ))}
                    </nav>
                    {!isPaidUser && (
                        <div className="sidebar-section">
                            <div className="upgrade-card">
                                <div className="upgrade-card-header">
                                    <ZapIcon className="sidebar-icon" />
                                    <span className="font-semibold">Upgrade to Pro</span>
                                </div>
                                <p className="upgrade-card-text">Unlock autonomous AI agents</p>
                                <Button variant="secondary" className="w-full" asChild>
                                    <Link href="/#pricing">Upgrade Now</Link>
                                </Button>
                            </div>
                        </div>
                    )}

                    <div className="sidebar-section">
                        <div className="user-profile">
                            <UserButton />
                            {isPaidUser && <Badge>Pro</Badge>}
                        </div>
                    </div>
                </div>
            </aside>
            <main className="main-content">
                <div className="main-content-inner">{children}</div>
            </main>
        </div>
    );
}