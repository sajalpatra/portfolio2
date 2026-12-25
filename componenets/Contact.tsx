"use client";
import emailjs from "emailjs-com";
import { Send } from "lucide-react";
import { useRef, useState } from "react";
import RevealHeading from "@/componenets/ui/RevealHeading";

type Status = "idle" | "sending" | "sent" | "failed";

const field =
  "mt-2 w-full rounded-xl border border-dim bg-canvas px-4 py-3 text-base font-normal text-fg outline-none transition-colors hover:border-muted focus:border-accent-soft focus:ring-3 focus:ring-accent/25";

export default function Contact() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current || status === "sending") return;

    setStatus("sending");
    try {
      await emailjs.sendForm(
        "service_vu1rmeu", // from EmailJS
        "template_7pfxfor", // from EmailJS
        formRef.current,
        "1FNAH1C4hB6K2g3aW", // from EmailJS
      );
      formRef.current.reset();
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <section id="contact" className="mx-auto max-w-7xl px-4 py-16 md:px-10 md:py-24">
      <div className="card grid gap-10 px-6 py-10 md:p-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <RevealHeading>Let&apos;s work together</RevealHeading>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            Tell me about your project with the form, or write to me directly at{" "}
            <a
              href="mailto:sajalpatra978@gmail.com"
              className="wrap-break-word font-medium text-accent-soft underline underline-offset-4"
            >
              sajalpatra978@gmail.com
            </a>
            .
          </p>
        </div>

        <form ref={formRef} onSubmit={sendEmail} className="space-y-5">
          <label className="block font-medium">
            Your name
            <input
              type="text"
              name="user_name"
              autoComplete="name"
              required
              className={field}
            />
          </label>
          <label className="block font-medium">
            Your email
            <input
              type="email"
              name="user_email"
              autoComplete="email"
              required
              className={field}
            />
          </label>
          <label className="block font-medium">
            Your message
            <textarea name="message" rows={5} required className={field} />
          </label>
          <button
            type="submit"
            disabled={status === "sending"}
            className="btn btn-primary disabled:opacity-70"
          >
            {status === "sending" ? "Sending…" : "Send message"}
            <Send className="size-4" />
          </button>
          <p role="status" className="min-h-7 font-medium">
            {status === "sent" && "Message sent. I'll reply by email."}
            {status === "failed" &&
              "Your message wasn't sent. Please email me at the address on this page."}
          </p>
        </form>
      </div>
    </section>
  );
}
