"use client";

import { useActionState } from "react";
import { ACTIVITIES, ACTIVITY_META } from "@/lib/activities";
import { saveEntry } from "@/server/entry-actions";
import { ErrorNote } from "@/components/bits";

export function EntryForm({
  id,
  activity,
  quantity,
  occurredOn,
  note,
  ownerId,
  owners,
  canAssign,
}: {
  id?: string;
  activity?: string;
  quantity?: number;
  occurredOn: string;
  note?: string;
  ownerId: string;
  owners: { id: string; name: string; email: string }[];
  canAssign: boolean;
}) {
  const [state, action, pending] = useActionState(saveEntry, { error: "" });
  return (
    <form action={action} className="fields panel">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      {canAssign ? (
        <label>
          Person
          <select name="ownerId" defaultValue={ownerId}>
            {owners.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} · {person.email}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="ownerId" value={ownerId} />
      )}
      <label>
        Activity
        <select name="activity" defaultValue={activity || "car_km"}>
          {ACTIVITIES.map((item) => (
            <option key={item} value={item}>
              {ACTIVITY_META[item].noun}
            </option>
          ))}
        </select>
      </label>
      <div className="inline-fields">
        <label>
          Quantity
          <input name="quantity" type="number" min="0.1" step="0.1" required defaultValue={quantity ?? ""} />
        </label>
        <label>
          Date
          <input name="occurredOn" type="date" required defaultValue={occurredOn} />
        </label>
      </div>
      <label>
        Note
        <textarea name="note" maxLength={400} defaultValue={note || ""} placeholder="Optional. A place, a reason, a route." />
      </label>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Save entry" : "Add to the week"}
      </button>
    </form>
  );
}
