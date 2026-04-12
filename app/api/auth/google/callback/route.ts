import { getUserByClerkId, upsertIntegration } from "@/db/queries";
import { encrypt } from "@/lib/encryption";
import { GoogleProvider, createOAuth2Client } from "@/lib/google";
import { auth } from "@clerk/nextjs/server";
import { Cookie } from "lucide-react";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  //get the cookies
  const cookieStore = await cookies();
  try {
    //verify auth
    const { userId: clerkId } = await auth();
    if(!clerkId) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    //parse the code from query params
    const code = request.nextUrl.searchParams.get("code");
    const state = request.nextUrl.searchParams.get("state");
    const error = request.nextUrl.searchParams.get("error");

    if(error){
        return NextResponse.redirect(
            new URL("/settings?error=consent_denied", request.url)
        );
    }

    if (!code || !state) {
      return NextResponse.redirect(
        new URL("/settings?error=missing_params", request.url),
      );
    }

    //validate the csrf token
    const storedState = cookieStore.get("google_oauth_state")?.value;
    if(!storedState || storedState !== state){
        return NextResponse.redirect(
            new URL("/settings?error=invalid_state", request.url)
        );
    }

    //parse the provider from state
    const {provider} = JSON.parse(
        Buffer.from(state, "base64url").toString(),
    ) as {nonce : string, provider : GoogleProvider};


    //exchange code for access token
    const oauth2Client = createOAuth2Client();
    const {tokens} = await oauth2Client.getToken(code);

    if(!tokens.access_token || !tokens.refresh_token){
        return NextResponse.redirect(
            new URL("/settings?error=no_tokens", request.url)
        );
    }

    //look up internal error
    const user = await getUserByClerkId(clerkId);
    if(!user){
        return NextResponse.redirect(
            new URL("/settings?error=user_not_found", request.url)
        );
    }


    //encrypt the token
    await upsertIntegration({
        userId : user.id,
        provider,
        accessToken : encrypt(tokens.access_token),
        refreshToken : encrypt(tokens.refresh_token),
        expiresAt : new Date(tokens.expiry_date ?? Date.now() + 3600 * 1000),
        scope : tokens.scope?.split(" ") || [],
    });

    //store the token in database
    
    

    //clera state cookie
    cookieStore.delete("google_oauth_state");

    //rediret to settings page
    return NextResponse.redirect(
        new URL(`/settings?connected=${provider}`, request.url)
    );

  } catch (error) {
    console.error("Google OAuth callback error:", error);
    cookieStore.delete("google_oauth_state");
    return NextResponse.redirect(
        new URL("/settings?error=callback_failed", request.url)
    );
  }
}
