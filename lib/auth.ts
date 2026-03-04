import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function getSession() {
  return await auth();
}

export async function requireSession() {
  const session = await getSession();
  if (!session) {
    redirect('/auth/signin');
  }
  return session;
}

export async function requireAdminSession() {
  const session = await requireSession();
  if ((session.user as any)?.role !== 'ADMIN') {
    redirect('/');
  }
  return session;
}
