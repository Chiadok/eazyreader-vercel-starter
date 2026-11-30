"use client";

import { useState, type FormEvent } from "react";
import type { DemoOpenLinkResult } from "../../lib/demo";

type Mode = "markdown" | "url";

export default function DemoPage() {
  const [mode, setMode] = useState<Mode>("markdown");
  const [markdown, setMarkdown] = useState("# Notes\n\nA short document to read in EazyReader.");
  const [title, setTitle] = useState("Notes");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DemoOpenLinkResult | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      const body =
        mode === "url"
          ? { url }
          : { markdown, title };
      const response = await fetch("/api/open-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as DemoOpenLinkResult & { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "Could not build an EazyReader link.");
      }
      setResult(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not build an EazyReader link.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Markdown demo</h1>
      <p className="lede">
        Get an Open in EazyReader link with no model key. EazyReader is free for
        Mac and PC.
      </p>

      <form className="stack" onSubmit={onSubmit}>
        <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="hint">Choose an input</legend>
          <label>
            <input
              type="radio"
              name="mode"
              checked={mode === "markdown"}
              onChange={() => setMode("markdown")}
            />{" "}
            Paste Markdown (creates an unlisted, expiring link)
          </label>
          <label>
            <input
              type="radio"
              name="mode"
              checked={mode === "url"}
              onChange={() => setMode("url")}
            />{" "}
            Paste a public .md or .txt URL (nothing is stored)
          </label>
        </fieldset>

        {mode === "markdown" ? (
          <>
            <p className="hint">
              This option stores the document at an unlisted, expiring link.
              Anyone with the link can read it. Do not paste secrets or personal
              data.
            </p>
            <div>
              <label htmlFor="title">Title</label>
              <input
                id="title"
                type="text"
                maxLength={120}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="markdown">Markdown</label>
              <textarea
                id="markdown"
                value={markdown}
                onChange={(event) => setMarkdown(event.target.value)}
              />
            </div>
          </>
        ) : (
          <div>
            <label htmlFor="url">Public file URL</label>
            <input
              id="url"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com/notes.md"
            />
          </div>
        )}

        <button type="submit" disabled={busy}>
          {busy ? "Building link..." : "Get EazyReader link"}
        </button>
      </form>

      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}

      {result ? (
        <section className="result" style={{ marginTop: "1.25rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Your link</h2>
          <p>
            <a className="button" href={result.open_link} rel="noreferrer">
              Open in EazyReader
            </a>
          </p>
          <p>
            <a href={result.open_link} rel="noreferrer">
              {result.open_link}
            </a>
          </p>
          {result.read_url ? (
            <p>
              Reading page:{" "}
              <a href={result.read_url} rel="noreferrer">
                {result.read_url}
              </a>
            </p>
          ) : null}
          {result.expires_at ? <p>Expires at {result.expires_at}</p> : null}
          {result.delete_token ? (
            <p>
              Delete token (shown once): <span className="token">{result.delete_token}</span>
            </p>
          ) : null}
          {result.note ? <p className="hint">{result.note}</p> : null}
        </section>
      ) : null}
    </>
  );
}
