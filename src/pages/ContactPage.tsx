import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail, Send, Users } from 'lucide-react';
import { TEAM_INFO } from '../data/platformData';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Research Collaboration');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please provide your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setTopic('Research Collaboration');
    setMessage('');
    setError('');
    setSubmitted(false);
  };

  return (
    <div className="bg-[#071421]">
      <section className="py-16 sm:py-20 bg-[#091928] border-b border-[#F4F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-mono tracking-wider text-[#00C8E8]">
            Contact &amp; Collaboration
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4F7FA] max-w-2xl leading-tight">
            Connect With Team {TEAM_INFO.teamName}
          </h1>
          <p className="text-base sm:text-lg text-[#9BAAB7] max-w-2xl leading-relaxed">
            Reach out regarding academic research inquiries, architectural feedback, or collaboration on uncertainty-aware radiographic analysis.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Team Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#102334] border border-[#F4F7FA]/10 rounded-xl p-7 space-y-5">
              <div className="flex items-center gap-2.5 text-[#00C8E8]">
                <Users className="w-5 h-5" />
                <h2 className="text-lg font-semibold text-[#F4F7FA]">
                  Project Leadership
                </h2>
              </div>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs font-mono text-[#9BAAB7]">Team</p>
                  <p className="text-[#F4F7FA] font-semibold mt-0.5">
                    {TEAM_INFO.teamName}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#F4F7FA]/10">
                  <p className="text-xs font-mono text-[#9BAAB7]">Team Leader</p>
                  <p className="text-[#F4F7FA] font-medium mt-0.5">
                    {TEAM_INFO.teamLeader.name}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#F4F7FA]/10">
                  <p className="text-xs font-mono text-[#9BAAB7]">Team Member</p>
                  <p className="text-[#F4F7FA] font-medium mt-0.5">
                    {TEAM_INFO.teamMember.name}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#102334] border border-[#F4F7FA]/10 rounded-xl p-7 space-y-3">
              <div className="flex items-center gap-2.5 text-[#19B9A5]">
                <Mail className="w-5 h-5" />
                <h2 className="text-base font-semibold text-[#F4F7FA]">
                  Clinical Data Advisory
                </h2>
              </div>
              <p className="text-sm text-[#9BAAB7] leading-relaxed">
                Please do not submit patient-identifiable information (PHI), clinical records, or personal X-ray scans through this contact form.
              </p>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7 bg-[#102334] border border-[#F4F7FA]/12 rounded-xl p-7 sm:p-9">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="space-y-1">
                  <h2 className="text-2xl font-semibold text-[#F4F7FA]">
                    Send an Inquiry
                  </h2>
                  <p className="text-sm text-[#9BAAB7]">
                    All fields are validated locally in this frontend foundation preview.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Dr. A. Sharma"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@institution.org"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                  >
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                  >
                    <option value="Research Collaboration">
                      Research Collaboration
                    </option>
                    <option value="Technical Architecture">
                      Technical Architecture
                    </option>
                    <option value="Academic Review">Academic Review</option>
                    <option value="General Feedback">General Feedback</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your research context, architectural questions, or collaboration notes..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] placeholder:text-[#9BAAB7]/50 focus:border-[#00C8E8] focus:outline-none resize-y"
                  />
                </div>

                {error && (
                  <p className="text-xs text-[#FF5C67]" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] text-[#071421] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Inquiry</span>
                </button>
              </form>
            ) : (
              <div className="py-6 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#19B9A5]/15 border border-[#19B9A5]/35 flex items-center justify-center text-[#19B9A5]">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-semibold text-[#F4F7FA]">
                  Inquiry Recorded Locally
                </h2>
                <p className="text-sm text-[#9BAAB7] leading-relaxed">
                  Thank you, <span className="text-[#F4F7FA] font-medium">{name}</span>. Your message regarding <span className="text-[#F4F7FA] font-medium">{topic}</span> has been validated in the frontend preview. Backend message dispatch will be connected in a subsequent platform phase.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-5 py-2.5 rounded-lg border border-[#F4F7FA]/15 text-sm font-medium text-[#F4F7FA] hover:bg-[#071421] transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
