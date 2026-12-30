import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTime } from '../utils';

export function ContactPage() {
  const { addContactMessage, contactMessages } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    addContactMessage({
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim() || 'Exhibition Inquiry',
      message: message.trim(),
    });
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setSent(true);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-950 dark:text-white">
          Contact Us
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Share feedback, report a false positive, or reach out about the TruthTrack AI science exhibition project.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">Subject</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Feedback, bug report, or exhibition question"
            className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">Message</label>
          <textarea
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
          />
        </div>
        {sent && (
          <p className="text-xs text-neutral-700 dark:text-neutral-300">
            Thank you — your message was saved in this local exhibition log.
          </p>
        )}
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md"
        >
          <Send className="w-4 h-4" />
          Send Message
        </button>
      </form>

      {contactMessages.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold">Saved Messages ({contactMessages.length})</h2>
          <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
            {contactMessages.map((m) => (
              <div key={m.id} className="py-3 text-xs space-y-1">
                <p className="font-semibold">{m.subject} · {m.name}</p>
                <p className="text-neutral-600 dark:text-neutral-400">{m.message}</p>
                <p className="text-neutral-500 font-mono">{formatDateTime(m.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
