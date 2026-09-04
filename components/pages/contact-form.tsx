"use client";

import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Mail, Send } from "lucide-react";

const inputClasses =
  "w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-[#172B3A] focus:outline-hidden focus:ring-2 focus:ring-[#00456C] placeholder:text-gray-400";
const labelClasses = "text-xs font-semibold text-[#173B50] block mb-1.5";

export function ContactForm() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email and message.");
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post("/contact-messages", {
        full_name: form.full_name,
        email: form.email,
        phone: form.phone || undefined,
        subject: form.subject || undefined,
        message: form.message,
      });
      setSubmitted(true);
      setForm({ full_name: "", email: "", phone: "", subject: "", message: "" });
      toast.success("Message sent successfully! We will get back to you shortly.");
    } catch (err: unknown) {
      const apiErr = err as { message?: string; errors?: Record<string, string[]> };
      const message = apiErr?.errors
        ? Object.values(apiErr.errors).flat().join(", ")
        : apiErr?.message || "Failed to send message. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-white border border-[#E1EFF9] rounded p-8 sm:p-10 flex flex-col items-center justify-center text-center space-y-4 min-h-[380px] shadow-[0px_14px_44px_rgba(7,59,99,0.07)]">
        <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
          <Send className="w-7 h-7 text-[#32A85A]" />
        </div>
        <h3 className="font-clash font-bold text-2xl text-[#172B3A]">Message Sent!</h3>
        <p className="text-sm text-[#5D7180] max-w-sm leading-relaxed">
          Thank you for contacting us. Our team will reply to your email as soon as possible.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="px-6 py-2.5 rounded-full bg-[#073B63] hover:bg-[#062c49] text-white font-bold text-sm transition-all"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E1EFF9] rounded p-6 sm:p-8 space-y-5 shadow-[0px_14px_44px_rgba(7,59,99,0.07)]"
    >
      <div className="flex items-center gap-2.5">
        <Mail className="w-5 h-5 text-[#32A85A]" />
        <h3 className="font-clash font-bold text-xl text-[#172B3A]">Send Us a Message</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClasses}>Full Name *</label>
          <input
            type="text"
            required
            value={form.full_name}
            onChange={update("full_name")}
            placeholder="e.g. John Doe"
            className={inputClasses}
          />
        </div>
        <div>
          <label className={labelClasses}>Email Address *</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={update("email")}
            placeholder="john@example.com"
            className={inputClasses}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClasses}>Phone / WhatsApp</label>
          <input
            type="tel"
            value={form.phone}
            onChange={update("phone")}
            placeholder="+1 234 567 890"
            className={inputClasses}
          />
        </div>
        <div>
          <label className={labelClasses}>Subject</label>
          <input
            type="text"
            value={form.subject}
            onChange={update("subject")}
            placeholder="How can we help?"
            className={inputClasses}
          />
        </div>
      </div>

      <div>
        <label className={labelClasses}>Message *</label>
        <textarea
          rows={5}
          required
          value={form.message}
          onChange={update("message")}
          placeholder="Tell us about your planned trip or any questions you have..."
          className="w-full p-3.5 rounded-lg border border-gray-300 bg-white text-sm text-[#172B3A] focus:outline-hidden focus:ring-2 focus:ring-[#00456C] placeholder:text-gray-400"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#FF721A] hover:bg-[#E8630A] disabled:opacity-60 text-white font-bold text-sm transition-all"
      >
        <Send className="w-4 h-4" />
        {isSubmitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
