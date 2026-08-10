import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { askAgent } from "@/lib/foundry";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { message, threadId } = (await req.json()) as {
    message?: string;
    threadId?: string;
  };

  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "Missing 'message'" }, { status: 400 });
  }

  try {
    const { reply, threadId: newThreadId } = await askAgent(message, threadId);
    return NextResponse.json({ reply, threadId: newThreadId });
  } catch (err) {
    console.error("Foundry agent call failed:", err);
    return NextResponse.json(
      { error: "The agent failed to respond. Please try again." },
      { status: 502 }
    );
  }
}
