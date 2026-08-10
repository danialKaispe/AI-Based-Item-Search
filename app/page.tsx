import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SignInGate from "@/components/SignInGate";
import ChatUI from "@/components/ChatUI";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return <SignInGate />;
  }

  return (
    <ChatUI
      userName={session.user.name ?? "Signed-in user"}
      userEmail={session.user.email ?? ""}
    />
  );
}
