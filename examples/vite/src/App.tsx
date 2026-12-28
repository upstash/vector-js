import { type FormEvent, useState } from "react";

type Match = { id: string; score: number; text: string };

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init);
  if (!res.ok) throw new Error(`${path} responded with ${res.status}`);
  return res.json() as Promise<T>;
}

export default function App() {
  const [note, setNote] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Match[] | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<void>) {
    setPending(true);
    setMessage("");
    try {
      await action();
    } catch (error) {
      console.error(error);
      setMessage("The request failed. Check the output of the API server.");
    } finally {
      setPending(false);
    }
  }

  function addNote(event: FormEvent) {
    event.preventDefault();
    run(async () => {
      await api("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: note }),
      });
      setNote("");
      setMessage("Note added. It can take a moment until searches find it.");
    });
  }

  function search(event: FormEvent) {
    event.preventDefault();
    run(async () => {
      const data = await api<{ results: Match[] }>(`/api/search?${new URLSearchParams({ q: query })}`);
      setResults(data.results);
    });
  }

  return (
    <main>
      <h1>Vite + Upstash Vector</h1>
      <p>Add a few notes, then search them by meaning instead of exact words.</p>

      <form onSubmit={addNote}>
        <label htmlFor="note">New note</label>
        <input id="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} required />
        <button disabled={pending}>Add</button>
      </form>

      <form onSubmit={search}>
        <label htmlFor="query">Search</label>
        <input id="query" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={500} required />
        <button disabled={pending}>Search</button>
      </form>

      <p role="status">{message}</p>

      {results?.length === 0 && <p>No notes yet. Add one above.</p>}
      {results && results.length > 0 && (
        <ol>
          {results.map(({ id, score, text }) => (
            <li key={id}>
              <span>{text}</span>
              <span>{score.toFixed(2)}</span>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
