import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getListStaffQueryKey,
  useListStaff,
  useRemoveStaffMember,
  useUpsertStaffMember,
  type StaffRole,
} from "@workspace/api-client-react";
import { Pencil, Plus, Shield, Trash2 } from "lucide-react";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export default function StaffAccess() {
  const queryClient = useQueryClient();
  const staffQuery = useListStaff({
    query: { queryKey: getListStaffQueryKey(), refetchInterval: 15_000 },
  });
  const staffMembers = staffQuery.data ?? [];
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<StaffRole>("helper");
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");

  const refreshStaff = async () => {
    await queryClient.invalidateQueries({ queryKey: getListStaffQueryKey() });
  };
  const saveStaff = useUpsertStaffMember({
    mutation: {
      onSuccess: async (member) => {
        await refreshStaff();
        setUsername("");
        setRole("helper");
        setEditing(false);
        setNotice(`${member.identifier} is now a ${member.role}.`);
      },
    },
  });
  const removeStaff = useRemoveStaffMember({
    mutation: {
      onSuccess: async () => {
        await refreshStaff();
        setNotice("Staff role removed.");
        setEditing(false);
        setUsername("");
      },
    },
  });

  const error = saveStaff.error || removeStaff.error || staffQuery.error;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    saveStaff.mutate({ data: { identifier: username.trim(), role } });
  }

  function remove(usernameToRemove: string) {
    if (!window.confirm(`Remove staff access from ${usernameToRemove}?`)) return;
    setNotice("");
    removeStaff.mutate({ identifier: usernameToRemove });
  }

  return (
    <section className="admin-panel" aria-labelledby="staff-access-title">
      <div className="admin-panel-heading">
        <div>
          <h2 id="staff-access-title">Helpers and testers</h2>
          <p>Use the exact Clerk username or email of an account that has registered.</p>
        </div>
        <span className="admin-count">{staffMembers.length} STAFF</span>
      </div>

      {notice && <div className="admin-notice" role="status">{notice}</div>}
      {error && <div className="admin-error" role="alert">{getErrorMessage(error)}</div>}

      <form onSubmit={submit}>
        <div className="admin-form-grid staff-form-grid">
          <div className="admin-field">
            <label htmlFor="staff-username">Account username or email</label>
            <input
              id="staff-username"
              autoComplete="off"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              maxLength={64}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="staff-role">Access level</label>
            <select
              id="staff-role"
              value={role}
              onChange={(event) => setRole(event.target.value as StaffRole)}
            >
              <option value="helper">Helper — full tier and roster access</option>
              <option value="tester">Tester — tiers up to LT3</option>
            </select>
          </div>
        </div>
        <div className="admin-actions">
          <button className="admin-button admin-button-primary" type="submit" disabled={saveStaff.isPending}>
            {editing ? <Pencil /> : <Plus />}
            {saveStaff.isPending ? "Saving…" : editing ? "Update access" : "Add staff"}
          </button>
          {editing && (
            <button
              className="admin-button"
              type="button"
              onClick={() => {
                setUsername("");
                setRole("helper");
                setEditing(false);
                setNotice("");
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-staff-list">
        {staffQuery.isLoading && !staffMembers.length ? (
          <div className="admin-empty">Loading staff…</div>
        ) : staffMembers.length ? (
          staffMembers.map((member) => (
            <div className="admin-staff-row" key={member.identifier}>
              <div className="admin-staff-identity">
                <span className="admin-staff-icon"><Shield size={15} /></span>
                <span className="admin-player-name">{member.identifier}</span>
              </div>
              <span className="admin-staff-role">{member.role}</span>
              <div className="admin-row-actions">
                <button
                  className="admin-button"
                  type="button"
                  onClick={() => {
                    setUsername(member.identifier);
                    setRole(member.role);
                    setEditing(true);
                    setNotice("");
                  }}
                >
                  <Pencil /> Edit
                </button>
                <button
                  className="admin-button admin-button-danger"
                  type="button"
                  onClick={() => remove(member.identifier)}
                  disabled={removeStaff.isPending}
                >
                  <Trash2 /> Remove
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="admin-empty">
            {staffQuery.isError ? "Staff could not be loaded." : "No helpers or testers have been added yet."}
          </div>
        )}
      </div>
    </section>
  );
}
