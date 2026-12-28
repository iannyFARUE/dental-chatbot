import { InviteForm } from "@/components/settings/InviteForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/data/dashboard";

/** Only owners can invite. The API enforces this too. */
export async function TeamSection() {
  const user = await getCurrentUser();
  if (user.role !== "owner") return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite a team member</CardTitle>
        <CardDescription>They&apos;ll get an email with a link to join your clinic. It expires in 48 hours.</CardDescription>
      </CardHeader>
      <CardContent>
        <InviteForm />
      </CardContent>
    </Card>
  );
}
