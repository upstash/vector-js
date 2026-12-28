import UploadData from './components/upload';
import QueryData from './components/search';

export default function Home() {
  return (
    <main>
      <div className="mx-auto grid max-w-[640px] gap-10 px-4 py-16">
        <header>
          <img
            className="w-10 mb-8"
            src="/upstash-logo.svg"
            alt="upstash logo"
          />

          <h1 className="text-2xl font-semibold text-balance">
            Get Started with Upstash Vector
          </h1>
          <p className="mt-2 text-neutral-600 dark:text-neutral-400">
            This is a simple example to demonstrate Upstash Vector with
            Next.js.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-4">
            <a
              className="underline underline-offset-4"
              href="https://upstash.com/docs/vector/overall/getstarted"
            >
              Docs
            </a>
            <a
              className="underline underline-offset-4"
              href="https://github.com/upstash/vector-js/tree/master/examples/nextjs"
            >
              Repository
            </a>
          </div>
        </header>

        {/* Upload Data Section */}
        <UploadData />

        {/* Query Data Section */}
        <QueryData />
      </div>
    </main>
  );
}
