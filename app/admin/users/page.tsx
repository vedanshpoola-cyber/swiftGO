import { listUsers } from "@/lib/data/admin";
import { UsersTable } from "@/components/admin/users-table";

export default async function AdminUsersPage() {
  const users = await listUsers();
  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Users</h1>
        <p className="mt-1 text-sm text-muted">{users.length} registered accounts</p>
      </div>
      <UsersTable users={users} />
    </div>
  );
}
