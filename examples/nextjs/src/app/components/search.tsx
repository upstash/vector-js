"use client"
import { useState } from 'react';
import { SearchResponse } from '../api/search/types';

export default function QueryData() {
  const [query, setQuery] = useState('artificial intelligence');
  const [results, setResults] = useState<{ id: string; data: string }[] | null>(null);    
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim()) {
      alert('Please enter a valid query.');
      return;
    }
    setPending(true)
    setError("")
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        body: JSON.stringify({ query }),
      });
      if (!res.ok) throw new Error(`The API responded with ${res.status}`);
      const { result } = await res.json() as SearchResponse;

      setResults(result);
    } catch (error) {
      console.error('Error querying data:', error);
      setError('The request failed. Check the environment variables and the server logs.');
      setResults(null);
    } finally {
      setPending(false)
    }
  };

  return (
    <div>
      <h2 className="text-lg font-medium">
        Next, you can query your vector index by entering a query:
      </h2>

      <form onSubmit={handleSearch} className="flex gap-2 mt-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="field"
          placeholder="Enter query"
          aria-label="Query"
        />
        <button
          disabled={pending}
          className="button"
        >
          {pending ? "Searching..." : "Search"}
        </button>
      </form>

      {error && <p role="alert" className="mt-4">{error}</p>}

      {results?.length === 0 && <p className="mt-4">No results. Upsert the data first.</p>}

      {results && results.length > 0 && (
        <div className="panel break-normal">
          <table className="table-auto w-full border-collapse">
            <tbody>
              {results.map((result, index) =>
                <tr key={index}>
                  <td className="w-32 py-1 pr-4 align-top font-medium">{result.id}</td>
                  <td className="py-1">{ result.data }</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
