"use client";

import { useChat } from "@ai-sdk/react";
import { useState } from "react";
import { isToolOutputPart, openLinkFromUnknown } from "../lib/open-links";

function toolTitle(type: string): string {
  const name = type.startsWith("tool-") ? type.slice(5) : type;
  if (name === "makeOpenLink") return "Open in EazyReader link";
  if (name === "viewMarkdown") return "EazyReader reading view";
  if (name === "publishMarkdown") return "Published Markdown";
  if (name === "getInstallInfo") return "Install info";
  if (name === "registerAgent") return "Agent registration";
  return name;
}

export default function ChatPage() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat();
  const busy = status === "submitted" || status === "streaming";

  return (
    <>
      <h1>Chat with EazyReader tools</h1>
      <p className="lede">
        Ask the model to write a Markdown note, or paste a public .md URL. It can
        call EazyReader tools and return an Open in EazyReader link. This page
        needs <code>AI_GATEWAY_API_KEY</code>. For a path with no model key, use
        the <a href="/demo">Markdown demo</a>.
      </p>

      <div className="messages" aria-live="polite">
        {messages.map((message) => (
          <article
            key={message.id}
            className={message.role === "user" ? "bubble user" : "bubble"}
          >
            <span className="who">{message.role === "user" ? "You" : "Assistant"}</span>
            {message.parts.map((part, index) => {
              if (part.type === "text") {
                return <div key={`${message.id}-${index}`}>{part.text}</div>;
              }
              if (!isToolOutputPart(part) && !(typeof part.type === "string" && part.type.startsWith("tool-"))) {
                return null;
              }
              const output = isToolOutputPart(part) ? part.output : undefined;
              const link = openLinkFromUnknown(output);
              const record =
                output && typeof output === "object" ? (output as Record<string, unknown>) : {};
              return (
                <div className="tool" key={`${message.id}-${index}`}>
                  <strong>{toolTitle(part.type)}</strong>
                  {typeof record.title === "string" ? <div>{record.title}</div> : null}
                  {typeof record.words === "number" ? (
                    <div>
                      {record.words} words
                      {typeof record.reading_minutes === "number"
                        ? `, about ${record.reading_minutes} min`
                        : ""}
                    </div>
                  ) : null}
                  {typeof record.note === "string" ? <div>{record.note}</div> : null}
                  {link ? (
                    <p>
                      <a className="button" href={link} rel="noreferrer">
                        Open in EazyReader
                      </a>
                    </p>
                  ) : null}
                </div>
              );
            })}
          </article>
        ))}
      </div>

      {error ? (
        <p className="error" role="alert">
          {error.message ||
            "The chat request failed. Check AI_GATEWAY_API_KEY, or try the Markdown demo."}
        </p>
      ) : null}

      {busy ? <p className="status">Working...</p> : null}

      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          const text = input.trim();
          if (!text || busy) return;
          sendMessage({ text });
          setInput("");
        }}
      >
        <label htmlFor="chat-input">Message</label>
        <textarea
          id="chat-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Write a short Markdown briefing, or paste a public .md URL"
        />
        <button type="submit" disabled={busy || !input.trim()}>
          Send
        </button>
      </form>
    </>
  );
}
