"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Logo } from "@/components/layout/Logo";

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      setSent(true);
      toast.success("Password reset email sent");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="min-h-[70vh] bg-brand-cream flex items-center justify-center py-16">
        <div className="w-full max-w-md mx-auto px-4">
          <div className="bg-white border border-border p-8 md:p-10">
            <div className="text-center mb-8">
              <Logo className="justify-center" />
              <h1 className="mt-6 font-serif text-2xl font-medium text-brand-black">
                Reset Password
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {sent
                  ? "Check your email for a reset link"
                  : "Enter your email to receive a reset link"}
              </p>
            </div>

            {!sent ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-1.5"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Sending..." : "Send Reset Link"}
                </Button>
              </form>
            ) : (
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-6">
                  If an account exists for {email}, you will receive an email
                  with instructions to reset your password.
                </p>
                <Button asChild variant="secondary">
                  <Link href="/login">Back to Login</Link>
                </Button>
              </div>
            )}

            {!sent && (
              <p className="mt-6 text-center text-sm text-muted-foreground">
                <Link
                  href="/login"
                  className="font-medium text-brand-black hover:text-brand-gold"
                >
                  Back to Login
                </Link>
              </p>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
