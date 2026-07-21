import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Save, X } from "lucide-react";
import { PageShell } from "@/components/admin/PageShell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    fullName: "Super Admin",
    email: "superadmin@enterprise.io",
    phone: "+1 555 010 0000",
  });
  const [draft, setDraft] = useState(profile);

  const save = () => {
    setProfile(draft);
    setEditing(false);
    toast.success("Profile updated");
  };

  return (
    <PageShell title="Profile" description="Your administrator profile.">
      <Card className="rounded-[18px] border-border">
        <CardContent className="space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                  SA
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="text-lg font-semibold">{profile.fullName}</div>
                <div className="text-xs text-muted-foreground">Role: Super Administrator</div>
              </div>
            </div>
            {editing ? (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="rounded-[12px]"
                  onClick={() => {
                    setDraft(profile);
                    setEditing(false);
                  }}
                >
                  <X className="h-4 w-4" /> Cancel
                </Button>
                <Button className="rounded-[12px]" onClick={save}>
                  <Save className="h-4 w-4" /> Save
                </Button>
              </div>
            ) : (
              <Button
                className="rounded-[12px]"
                onClick={() => {
                  setDraft(profile);
                  setEditing(true);
                }}
              >
                <Pencil className="h-4 w-4" /> Edit
              </Button>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label>Full Name</Label>
              {editing ? (
                <Input
                  className="rounded-[12px]"
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                />
              ) : (
                <div className="rounded-[12px] border border-border bg-muted/40 px-3 py-2 text-sm">
                  {profile.fullName}
                </div>
              )}
            </div>
            <div className="grid gap-2">
              <Label>Email Address</Label>
              {editing ? (
                <Input
                  className="rounded-[12px]"
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                />
              ) : (
                <div className="rounded-[12px] border border-border bg-muted/40 px-3 py-2 text-sm">
                  {profile.email}
                </div>
              )}
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label>Phone Number</Label>
              {editing ? (
                <Input
                  className="rounded-[12px]"
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                />
              ) : (
                <div className="rounded-[12px] border border-border bg-muted/40 px-3 py-2 text-sm">
                  {profile.phone}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
