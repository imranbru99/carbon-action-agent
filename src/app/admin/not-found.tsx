import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div>
      <h1>Nothing in the yard at that address</h1>
      <Link className="btn" href="/admin">
        Yard home
      </Link>
    </div>
  );
}
