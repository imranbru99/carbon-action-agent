"use client";

import { useActionState } from "react";
import { saveProfile } from "@/server/account-actions";
import { ErrorNote } from "@/components/bits";

export function ProfileForm({
  name,
  phone,
  address,
  notifyOnAction,
}: {
  name: string;
  phone: string;
  address: string;
  notifyOnAction: boolean;
}) {
  const [state, action, pending] = useActionState(saveProfile, { error: "" });
  return (
    <form action={action} className="fields panel">
      <label>
        Name
        <input name="name" required minLength={2} defaultValue={name} />
      </label>
      <div className="inline-fields">
        <label>
          Phone
          <input name="phone" defaultValue={phone} />
        </label>
        <label>
          Address
          <input name="address" defaultValue={address} />
        </label>
      </div>
      <label className="choice">
        <input type="checkbox" name="notifyOnAction" defaultChecked={notifyOnAction} />
        <span>Leave a notice when CARBON_WEEK stores a cut.</span>
      </label>
      <div className="inline-fields">
        <label>
          Current password
          <input name="currentPassword" type="password" autoComplete="current-password" />
        </label>
        <label>
          New password
          <input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} />
        </label>
      </div>
      <p className="muted">Leave the password fields empty to keep the current one.</p>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
