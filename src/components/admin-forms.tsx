"use client";

import { useActionState } from "react";
import { ACTIVITIES, ACTIVITY_META } from "@/lib/activities";
import { saveFactors, saveRole, saveSettings, saveUser } from "@/server/admin-actions";
import { enqueueWeekJob } from "@/server/job-actions";
import { ErrorNote } from "@/components/bits";
import type { PermissionKey } from "@/lib/permissions";

export function UserForm({
  id,
  name,
  email,
  phone,
  address,
  roleId,
  active,
  roles,
}: {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  roleId?: string;
  active?: boolean;
  roles: { id: string; name: string }[];
}) {
  const [state, action, pending] = useActionState(saveUser, { error: "" });
  return (
    <form action={action} className="fields panel">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Name
        <input name="name" required defaultValue={name || ""} />
      </label>
      <label>
        Email
        <input name="email" type="email" required defaultValue={email || ""} />
      </label>
      <div className="inline-fields">
        <label>
          Phone
          <input name="phone" defaultValue={phone || ""} />
        </label>
        <label>
          Address
          <input name="address" defaultValue={address || ""} />
        </label>
      </div>
      <label>
        Role
        <select name="roleId" defaultValue={roleId || roles[0]?.id}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {id ? "Replacement password" : "Password"}
        <input name="password" type="password" autoComplete="new-password" required={!id} minLength={id ? undefined : 8} />
      </label>
      <label className="choice">
        <input type="checkbox" name="active" defaultChecked={active ?? true} />
        <span>Account is active</span>
      </label>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Save account" : "Create account"}
      </button>
    </form>
  );
}

export function RoleForm({
  id,
  name,
  description,
  selected,
  permissions,
  locked,
}: {
  id: string;
  name: string;
  description: string;
  selected: string[];
  permissions: { key: string; name: string; description: string }[];
  locked: PermissionKey[];
}) {
  const [state, action, pending] = useActionState(saveRole, { error: "" });
  return (
    <form action={action} className="fields panel">
      <input type="hidden" name="id" value={id} />
      <p className="kicker">{name}</p>
      <label>
        Description
        <textarea name="description" required defaultValue={description} />
      </label>
      <div className="check-list">
        {permissions.map((permission) => {
          const disabled = name === "STAFF" && locked.includes(permission.key as PermissionKey);
          return (
            <label key={permission.key} className="choice">
              <input
                type="checkbox"
                name="permission"
                value={permission.key}
                defaultChecked={selected.includes(permission.key) && !disabled}
                disabled={disabled}
              />
              <span>
                <strong>{permission.name}</strong>
                <br />
                <span className="muted">{permission.description}</span>
                {disabled ? <span className="muted"> Staff cannot hold this.</span> : null}
              </span>
            </label>
          );
        })}
      </div>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save role"}
      </button>
    </form>
  );
}

export function FactorForm({ rows }: { rows: { activity: string; gramsPerUnit: number }[] }) {
  const [state, action, pending] = useActionState(saveFactors, { error: "" });
  return (
    <form action={action} className="fields panel">
      {ACTIVITIES.map((activity) => {
        const current = rows.find((row) => row.activity === activity);
        return (
          <label key={activity}>
            {ACTIVITY_META[activity].label} · grams CO2e per {ACTIVITY_META[activity].unit}
            <input
              name={`grams_${activity}`}
              inputMode="numeric"
              pattern="[0-9]*"
              required
              defaultValue={current?.gramsPerUnit ?? 0}
            />
          </label>
        );
      })}
      <p className="muted">Whole grams only. Changing a factor changes the live sum. Stored cuts update when CARBON_WEEK runs again.</p>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save factors"}
      </button>
    </form>
  );
}

export function SettingsForm({
  companyName,
  supportEmail,
  actionsOn,
}: {
  companyName: string;
  supportEmail: string;
  actionsOn: boolean;
}) {
  const [state, action, pending] = useActionState(saveSettings, { error: "" });
  return (
    <form action={action} className="fields panel">
      <label>
        Install name
        <input name="companyName" required defaultValue={companyName} />
      </label>
      <label>
        Support email
        <input name="supportEmail" type="email" required defaultValue={supportEmail} />
      </label>
      <label className="choice">
        <input type="checkbox" name="actionsEnabled" defaultChecked={actionsOn} />
        <span>actionsEnabled — CARBON_WEEK may store a WeekAction</span>
      </label>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}

export function EnqueueForm({
  people,
  from,
  to,
}: {
  people: { id: string; name: string; email: string }[];
  from: string;
  to: string;
}) {
  const [state, action, pending] = useActionState(enqueueWeekJob, { error: "" });
  return (
    <form action={action} className="fields panel">
      <label>
        Person
        <select name="userId" defaultValue={people[0]?.id}>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name} · {person.email}
            </option>
          ))}
        </select>
      </label>
      <div className="inline-fields">
        <label>
          From
          <input name="from" type="date" required defaultValue={from} />
        </label>
        <label>
          To
          <input name="to" type="date" required defaultValue={to} />
        </label>
      </div>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Queuing…" : "Queue CARBON_WEEK"}
      </button>
    </form>
  );
}
