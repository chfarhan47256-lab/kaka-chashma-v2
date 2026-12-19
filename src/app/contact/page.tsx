"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // TODO: Connect to contact API / email
    await new Promise((r) => setTimeout(r, 800));
    toast.success("Message sent! We'll get back to you soon.");
    setForm({ name: "", email: "", subject: "", message: "" });
    setLoading(false);
  };

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="min-h-screen bg-white">
        <div className="border-b border-border bg-brand-cream">
          <div className="container-custom py-16 md:py-24 text-center">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold mb-3">
              Get in Touch
            </p>
            <h1 className="heading-display text-brand-black">Contact Us</h1>
          </div>
        </div>

        <div className="container-custom py-16 md:py-24">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
            {/* Contact Info */}
            <div>
              <h2 className="font-serif text-2xl font-medium text-brand-black mb-6">
                We&apos;d Love to Hear From You
              </h2>
              <p className="text-brand-muted mb-10 leading-relaxed">
                Have a question about an order, product, or anything else?
                Reach out and our team will respond as soon as possible.
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <Mail className="h-5 w-5 text-brand-gold mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-brand-black">Email</p>
                    <a
                      href="mailto:hello@kakachashma.com"
                      className="text-sm text-muted-foreground hover:text-brand-gold"
                    >
                      hello@kakachashma.com
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Phone className="h-5 w-5 text-brand-gold mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-brand-black">Phone</p>
                    <a
                      href="tel:+923001234567"
                      className="text-sm text-muted-foreground hover:text-brand-gold"
                    >
                      +92 300 1234567
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <MapPin className="h-5 w-5 text-brand-gold mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-brand-black">
                      Location
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Lahore, Pakistan
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    required
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    required
                    className="mt-1.5"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  value={form.subject}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, subject: e.target.value }))
                  }
                  required
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="message">Message</Label>
                <textarea
                  id="message"
                  value={form.message}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, message: e.target.value }))
                  }
                  required
                  rows={5}
                  className="mt-1.5 w-full border border-border bg-white px-4 py-3 text-sm focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold"
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
