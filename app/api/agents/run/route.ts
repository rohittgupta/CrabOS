import { getUserByClerkId, getUsersWithAgentEnabled } from "@/db/queries";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { runAgent } from "@/lib/agent";

export async function POST(request: NextRequest){
    const cronSecret = request.headers.get
    ("authorization");
    const isCron = process.env.CRON_SECRET &&
    cronSecret === `Bearer ${process.env.CRON_SECRET}`;
    //2 jobs
    //1 manula run job
    
    if(!isCron){
        //auth
        const {userId : clerkId} = await auth();
        if(!clerkId){
            return NextResponse.json({message: "Unauthorized"},
                {status: 401}
            );
        }
        //get clerk user by id
        const user = await getUserByClerkId(clerkId);
        if(!user){
            return NextResponse.json({message: "User not found"},
                {status: 404}
            );
        }
        if(!user.agentEnabled){
            return NextResponse.json({
                message: "Agent is not enabled by user"
            }, {status: 403});
        }


        //run agent
        const agent = await runAgent(user.id);
        return NextResponse.json(agent);
    }


    //2 auto run job - cron
    const results = [];
    const eligibleUsers = await getUsersWithAgentEnabled();
    for(const {userId} of eligibleUsers){
        const result = await runAgent(userId);
        results.push({
            userId: userId,
            status: result.status,
            summary: result.summary
        });
    }

    //cron job
    //get clerk user by id
    //run agent
    return NextResponse.json({
        results, processedCount: results.length
    });
 
}