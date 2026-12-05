import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function PlayersIndexPage() {
  const user = await getCurrentUser();

  if (user?.username) {
    redirect(`/players/${user.username}`);
  }

  redirect("/");
}