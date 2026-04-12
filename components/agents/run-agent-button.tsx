"use client";
import { useTransition } from "react";
import { Button } from "../ui/button";
import { Loader2Icon } from "lucide-react";
import { useRouter } from "next/navigation";

export default function RunAgentButton() {
    const [isPending, startTransition] = useTransition();

    const router = useRouter();
    const handleRunAgent = async () => {
        startTransition(async () => {
            try {
                
                const response = await fetch("/api/agents/run",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({})
                    }
                );

                const result = await response.json();
                if(!response.ok){
                    console.error("Agent run failed", result.error);
                }

                console.log(result);

                router.refresh();//automatically refresh ..

            } catch (error) {
                console.log("Agent Run Error", error);
                return;
            }
        })
    };

    return (
        <Button
            className="w-full"
            variant={"outline"}
            onClick={handleRunAgent}
            disabled = {isPending}
            >
            {
                isPending ? (
                    <>
                    <Loader2Icon className="spinner-icon"/>
                    Running Agent...
                    </>
                ) : (
                    "Run Agent NOW"
                )
            }
        </Button>
    );
}