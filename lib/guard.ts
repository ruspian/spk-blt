import { redirect } from "next/navigation";
import { auth } from "@/auth";

export async function wajibAdmin(): Promise<{
  readonly id: string;
  readonly nama: string;
}> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return { id: session.user.id, nama: session.user.name ?? "Admin" };
}
