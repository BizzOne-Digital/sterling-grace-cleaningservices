import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin/dashboard");
  return <LoginForm />;
}
