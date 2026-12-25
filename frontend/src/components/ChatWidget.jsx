import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MessageCircle, Send, X } from "lucide-react";
import { API_BASE } from "../config/api";

const MAX_TEXT = 500;
const SLOW_AFTER_MS = 6000;
const GIVE_UP_AFTER_MS = 90000;

const WELCOME =
  "Hello! Tell me what you need, and I will help you find the right doctor or service. You can write in English, Hindi or Hinglish.";

const SUGGESTIONS = [
  "Which doctor should I see for a skin problem?",
  "Which doctor has the lowest fee?",
  "How do I book an appointment?",
];

const ResultCard = ({ item, to, onOpen }) => (
  <Link
    to={to}
    onClick={onOpen}
    className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white p-2 hover:border-emerald-500 hover:shadow-md transition"
  >
    {item.imageUrl ? (
      <img src={item.imageUrl} alt="" className="w-11 h-11 rounded-full object-cover shrink-0" />
    ) : (
      <span className="w-11 h-11 rounded-full bg-emerald-100 shrink-0" />
    )}
    <span className="min-w-0 flex-1">
      <span className="block font-semibold text-emerald-900 text-sm truncate">{item.name}</span>
      <span className="block text-xs text-gray-600 truncate">{item.detail}</span>
    </span>
    <span className="text-right text-xs shrink-0">
      <span className="block font-semibold text-emerald-700">₹{item.price}</span>
      <span className={item.available ? "text-emerald-700" : "text-red-600"}>
        {item.available ? "Available" : "Not available"}
      </span>
    </span>
  </Link>
);

const ChatWidget = () => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, busy, slow, open]);

  // the chat is only for patients
  if (pathname.startsWith("/doctor-admin")) return null;

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  const send = async (value) => {
    const question = value.trim();
    if (!question || busy) return;

    const history = [...messages.filter((m) => !m.failed), { role: "user", text: question }];
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setText("");
    setBusy(true);
    const slowTimer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(GIVE_UP_AFTER_MS),
        body: JSON.stringify({
          messages: history.slice(-8).map(({ role, text }) => ({ role, text })),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.reply) {
        throw new Error(json?.message || "The assistant is not available right now.");
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: json.reply,
          emergency: json.emergency,
          doctors: json.doctors || [],
          services: json.services || [],
        },
      ]);
    } catch (err) {
      const message =
        err instanceof TypeError || err?.name === "TimeoutError"
          ? "Could not reach the server. Please try again."
          : err.message;
      setMessages((prev) => {
        const next = prev.map((m, i) => (i === prev.length - 1 ? { ...m, failed: true } : m));
        return [...next, { role: "assistant", text: message, failed: true }];
      });
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setBusy(false);
    }
  };

  const closeOnPhone = () => {
    if (window.innerWidth < 640) setOpen(false);
  };

  return (
    <div className="font-serif">
      {open && (
        <section
          role="dialog"
          aria-label="MediCare assistant"
          onKeyDown={(e) => e.key === "Escape" && close()}
          className="fixed z-50 right-4 left-4 sm:left-auto bottom-36 sm:w-96 h-[28rem] max-h-[70vh] flex flex-col rounded-3xl bg-emerald-50 border border-emerald-200 shadow-2xl overflow-hidden"
        >
          <header className="flex items-center justify-between bg-emerald-600 text-white px-4 py-3">
            <div>
              <h2 className="font-semibold leading-tight">MediCare Assistant</h2>
              <p className="text-xs text-emerald-50">AI help to find a doctor. Not medical advice.</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close chat"
              className="p-1 rounded-full hover:bg-emerald-700 transition cursor-pointer"
            >
              <X size={20} />
            </button>
          </header>

          <div ref={listRef} aria-live="polite" className="flex-1 overflow-y-auto p-3 space-y-3 text-sm">
            <p className="bg-white rounded-2xl rounded-tl-sm px-3 py-2 mr-8 shadow-sm">{WELCOME}</p>

            {messages.length === 0 && (
              <div className="flex flex-col items-start gap-2">
                {SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => send(item)}
                    className="text-left rounded-full border border-emerald-300 bg-white text-emerald-800 px-3 py-1.5 hover:bg-emerald-100 transition cursor-pointer"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m, i) =>
              m.role === "user" ? (
                <p
                  key={i}
                  className="bg-emerald-600 text-white rounded-2xl rounded-tr-sm px-3 py-2 w-fit max-w-[85%] ml-auto wrap-break-word"
                >
                  {m.text}
                </p>
              ) : (
                <div key={i} className="mr-6 space-y-2">
                  <p
                    className={`rounded-2xl rounded-tl-sm px-3 py-2 shadow-sm whitespace-pre-line wrap-break-word ${
                      m.emergency || m.failed ? "bg-red-50 text-red-800 border border-red-200" : "bg-white"
                    }`}
                  >
                    {m.text}
                  </p>
                  {m.doctors?.map((d) => (
                    <ResultCard key={d.id} item={d} to={`/doctors/${d.id}`} onOpen={closeOnPhone} />
                  ))}
                  {m.services?.map((s) => (
                    <ResultCard key={s.id} item={s} to={`/services/${s.id}`} onOpen={closeOnPhone} />
                  ))}
                </div>
              ),
            )}

            {busy && (
              <p className="bg-white rounded-2xl rounded-tl-sm px-3 py-2 mr-8 w-fit shadow-sm text-gray-600">
                {slow ? "The server is waking up. This can take a minute..." : "Typing..."}
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
            className="flex items-center gap-2 p-3 bg-white border-t border-emerald-200"
          >
            <input
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX_TEXT}
              aria-label="Your message"
              placeholder="Type your message"
              className="flex-1 min-w-0 rounded-full border border-emerald-200 px-4 py-2 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <button
              type="submit"
              disabled={busy || !text.trim()}
              aria-label="Send message"
              className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer disabled:cursor-default"
            >
              <Send size={18} />
            </button>
          </form>
        </section>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? "Close chat" : "Chat with the MediCare assistant"}
        aria-expanded={open}
        title="Chat with the MediCare assistant"
        className="fixed right-4 bottom-20 z-50 w-11 h-11 rounded-full flex items-center justify-center bg-emerald-600 text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl cursor-pointer"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </div>
  );
};

export default ChatWidget;
