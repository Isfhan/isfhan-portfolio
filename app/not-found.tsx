import Link from "next/link";

export default function NotFound() {
  return (
    <main className="nf">
      <pre>{`visitor@isfhanos:~$ open this-page
command not found`}</pre>
      <Link href="/">Back to the desktop</Link>
    </main>
  );
}
