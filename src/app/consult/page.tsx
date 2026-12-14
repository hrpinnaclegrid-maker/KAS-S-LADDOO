"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  HeartHandshake,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Loader2,
  HelpCircle,
  MessageCircle,
  User,
  Phone,
  Mail,
  CreditCard,
} from "lucide-react";
import { ConsultationBooking } from "@/types";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { getMinConsultationDateISO, isConsultationSlotAllowed } from "@/lib/bookingCutoff";
import { Container, Section, SectionHeader, Button, Input, Textarea, Card, Badge } from "@/components/ui";

const CONSULTATION_FEE = Number(process.env.NEXT_PUBLIC_CONSULTATION_FEE || 999);

const topics = [
  {
    id: "Nutritional Psychology & Emotional Snacking Habits",
    title: "Nutritional Psychology & Stress Snacking",
    desc: "Address emotional cravings, mid-afternoon energy crashes, and mindful eating habits.",
  },
  {
    id: "Organizational Psychology & Workplace Stress / Burnout",
    title: "Organizational Psychology & Workplace Stress",
    desc: "Address desk fatigue, executive burnout cycles, and establish sustainable cognitive routines during high-tempo work rhythms.",
  },
  {
    id: "HRM & People-Centered Corporate Well-Being",
    title: "HRM & Corporate Well-Being Advisory",
    desc: "Guidance for HR leaders, founders, and teams on fostering supportive workplace health environments and human vitality.",
  },
  {
    id: "Career Guidance, Habit Formation & Emotional Resilience",
    title: "Career Transitions & Habit Coaching",
    desc: "Integrative behavioural counselling for professionals navigating career transitions, situational discipline, and self-care.",
  },
  {
    id: "Family & Child Healthy Snacking Routine",
    title: "Family & Child Snacking Routine",
    desc: "Gently transition children and teens from ultra-processed packaged snacks to wholesome Indian foods.",
  },
  {
    id: "Women's Life-Stage Nourishment (Postnatal / Hormonal)",
    title: "Women's Life-Stage Nourishment",
    desc: "Tailored nutritional advice for fertility, postpartum strength, bone density, and hormonal care.",
  },
  {
    id: "Men's Vitality, Energy & Workout Nutrition",
    title: "Men's Metabolic Vitality & Active Living",
    desc: "Natural whole food fueling for endurance sports, desk stamina, and muscle recovery.",
  },
  {
    id: "Older Adults Gentle Digestion & Traditional Nutrition",
    title: "Senior Digestive Care & Nutrition",
    desc: "Gentle textures, herbal spice pairing, and comforting traditional digestion support.",
  },
] as const;

const timeSlots = [
  "Morning (10:00 AM - 12:00 PM IST)",
  "Afternoon (02:00 PM - 04:00 PM IST)",
  "Evening (05:00 PM - 07:00 PM IST)",
] as const;

export default function ConsultPage() {
  const [formData, setFormData] = useState({
    clientName: "",
    phone: "",
    email: "",
    topic: "Nutritional Psychology & Emotional Snacking Habits",
    preferredDate: "",
    preferredTime: "Morning (10:00 AM - 12:00 PM IST)",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentMode, setPaymentMode] = useState<"razorpay" | "later">("razorpay");
  const [confirmedBooking, setConfirmedBooking] = useState<ConsultationBooking | null>(null);
  const [minDateISO, setMinDateISO] = useState<string>("");

  useEffect(() => {
    setMinDateISO(getMinConsultationDateISO());
  }, []);

  const handleDateChange = (newDate: string) => {
    const firstAllowedSlot = timeSlots.find((s) => isConsultationSlotAllowed(newDate, s).allowed);
    setFormData((prev) => ({
      ...prev,
      preferredDate: newDate,
      preferredTime:
        isConsultationSlotAllowed(newDate, prev.preferredTime).allowed || !firstAllowedSlot
          ? prev.preferredTime
          : firstAllowedSlot,
    }));
  };

  const saveConsultationBooking = async (paymentMeta?: { razorpayOrderId: string; razorpayPaymentId: string }) => {
    const res = await fetch("/api/consultations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        fee: CONSULTATION_FEE,
        paymentStatus: paymentMeta ? "Paid" : "Pending",
        razorpayOrderId: paymentMeta?.razorpayOrderId,
        razorpayPaymentId: paymentMeta?.razorpayPaymentId,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to schedule consultation.");
    }

    setConfirmedBooking(data.consultation);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.clientName.trim() || !formData.phone.trim() || !formData.preferredDate) {
      setError("Please fill in your name, contact phone number, and preferred appointment date.");
      return;
    }

    const slotCheck = isConsultationSlotAllowed(formData.preferredDate, formData.preferredTime);
    if (!slotCheck.allowed) {
      setError(
        slotCheck.reason ||
          "Consultations require at least 24 hours advance notice. Instant or same-day bookings are not available."
      );
      return;
    }

    setLoading(true);

    try {
      if (paymentMode === "razorpay") {
        await openRazorpayCheckout({
          amount: CONSULTATION_FEE,
          receipt: `cons_${Date.now()}`,
          description: `1-on-1 Consultation: ${formData.topic}`,
          prefill: {
            name: formData.clientName.trim(),
            email: formData.email.trim() || undefined,
            contact: formData.phone.trim(),
          },
          notes: {
            preferredDate: formData.preferredDate,
            preferredTime: formData.preferredTime,
          },
          onSuccess: async (paymentMeta) => {
            try {
              await saveConsultationBooking(paymentMeta);
            } catch (err: any) {
              setError(err.message || "Payment succeeded, but booking failed. Please contact support.");
            } finally {
              setLoading(false);
            }
          },
          onError: (msg) => {
            setError(msg);
            setLoading(false);
          },
          onDismiss: () => {
            setLoading(false);
          },
        });
        return;
      }

      await saveConsultationBooking();
      setLoading(false);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  const handleReset = () => {
    setConfirmedBooking(null);
    setFormData({
      clientName: "",
      phone: "",
      email: "",
      topic: topics[0].id,
      preferredDate: "",
      preferredTime: timeSlots[0],
      notes: "",
    });
  };

  return (
    <div className="py-10 sm:py-16 space-y-12">
      <Container size="lg">
        {/* Banner */}
        <SectionHeader
          label="1-on-1 Guidance"
          icon={<HeartHandshake className="w-5 h-5 text-gold-600" />}
          title="Book Consultation with Dr. Afroz"
          description={
            <>
              Schedule a personalized 1-on-1 session with{" "}
              <strong className="text-ink-dark">Dr. Khan Afroz Shams</strong> (Ph.D. Organizational
              Psychology, MAHRM, Certified Nutritional Counsellor) bridging nutritional psychology,
              workplace wellness, and mindful family habits.
            </>
          }
          align="center"
        />

        {confirmedBooking ? (
          /* Confirmation Success State */
          <Card variant="elevated" padding="xl" className="text-center space-y-6 animate-fade-in-up">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
            </div>

            <div className="space-y-1">
              <Badge variant="success" size="md">
                Appointment Request Confirmed
              </Badge>
              <h2 className="font-serif font-bold text-2xl sm:text-3xl text-ink-dark">
                Thank You, {confirmedBooking.clientName}!
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto">
                Dr. Afroz's team will review your requested slot and message you on WhatsApp to confirm connection details.
              </p>
            </div>

            <Card variant="outlined" padding="md" className="max-w-md mx-auto text-left text-xs space-y-2.5">
              <div className="flex justify-between border-b border-border-light pb-2">
                <span className="text-ink-muted font-semibold">Reference ID:</span>
                <span className="font-mono font-bold text-ink-dark">{confirmedBooking.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted font-semibold">Date & Time:</span>
                <span className="font-semibold text-ink-dark">
                  {confirmedBooking.preferredDate} ({confirmedBooking.preferredTime})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted font-semibold">Focus Area:</span>
                <span className="font-semibold text-ink-dark truncate max-w-[220px]">
                  {confirmedBooking.topic}
                </span>
              </div>
            </Card>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link href="/shop">
                <Button size="lg" fullWidth>
                  Explore The Laddu Collection
                </Button>
              </Link>
              <Button variant="outline" size="md" fullWidth onClick={handleReset}>
                Book Another Session
              </Button>
            </div>
          </Card>
        ) : (
          /* Interactive Booking Form */
          <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in-up">
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex items-center gap-2 animate-fade-in" role="alert">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* Step 1: Topic Selection */}
            <Card variant="outlined" padding="lg" className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-gold-100 text-gold-600 flex items-center justify-center text-xs font-bold">1</span>
                <span className="text-xs font-bold uppercase tracking-wider text-forest-700">Select Consultation Focus Area</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {topics.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, topic: t.id })}
                    className={`text-left p-4 rounded-xl border transition-all text-xs ${
                      formData.topic === t.id
                        ? "border-gold-500 bg-amber-50/70 shadow-sm"
                        : "border-border-light bg-cream hover:bg-cream-warm"
                    }`}
                  >
                    <div className="font-serif font-bold text-sm text-ink-dark">{t.title}</div>
                    <div className="text-[11px] text-ink-muted mt-1 leading-relaxed">{t.desc}</div>
                  </button>
                ))}
              </div>
            </Card>

            {/* Step 2: Date & Slot */}
            <Card variant="outlined" padding="lg" className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-gold-100 text-gold-600 flex items-center justify-center text-xs font-bold">2</span>
                <span className="text-xs font-bold uppercase tracking-wider text-forest-700">Preferred Schedule</span>
              </div>
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>24-Hour Advance Booking Cut-Off:</strong> No instant or same-day consultations. Please select a date and slot at least <strong>24 hours in advance</strong>.
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Select Preferred Date *"
                  type="date"
                  required
                  min={minDateISO || undefined}
                  value={formData.preferredDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  leftIcon={<Calendar className="w-4 h-4" />}
                />
                <div>
                  <label className="label">Preferred Time Slot</label>
                  <select
                    value={formData.preferredTime}
                    onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                    className="input appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 20 20%27%3E%3Cpath stroke=%27%23655544%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%271.5%27 d=%27M6 8l4 4 4-4%27/%3E%3C/svg%27%3E')] bg-right-3 bg-center bg-no-repeat pr-10"
                  >
                    {timeSlots.map((s, idx) => {
                      const slotAllowed =
                        !formData.preferredDate ||
                        !minDateISO ||
                        isConsultationSlotAllowed(formData.preferredDate, s).allowed;
                      return (
                        <option key={idx} value={s} disabled={!slotAllowed}>
                          {slotAllowed ? s : `${s} (Within 24h — Unavailable)`}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
            </Card>

            {/* Step 3: Contact Details */}
            <Card variant="outlined" padding="lg" className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-gold-100 text-gold-600 flex items-center justify-center text-xs font-bold">3</span>
                <span className="text-xs font-bold uppercase tracking-wider text-forest-700">Your Contact Information</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name *"
                  required
                  placeholder="e.g. Shalini Roy"
                  value={formData.clientName}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  leftIcon={<User className="w-4 h-4" />}
                />
                <Input
                  label="WhatsApp Phone Number *"
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  leftIcon={<Phone className="w-4 h-4" />}
                />
              </div>

              <Input
                label="Email Address (Optional)"
                type="email"
                placeholder="shalini@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                leftIcon={<Mail className="w-4 h-4" />}
              />

              <Textarea
                label="Share any questions or dietary patterns you want Dr. Afroz to review (Optional)"
                placeholder="e.g. I experience 4 PM sweet cravings during work sprints, looking for realistic habit swaps..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
              />
            </Card>

            {/* Payment Option & Submit Button */}
            <div className="pt-4 border-t border-border-light space-y-4">
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-dark flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-gold-600" />
                  Consultation Fee &amp; Payment (₹{CONSULTATION_FEE})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label
                    className={`p-3.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all ${
                      paymentMode === "razorpay"
                        ? "border-gold-500 bg-amber-50/70 font-bold text-ink-dark"
                        : "border-border-mid bg-surface-warm text-ink-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name="consultPayment"
                      checked={paymentMode === "razorpay"}
                      onChange={() => setPaymentMode("razorpay")}
                      className="accent-gold-600"
                    />
                    <div>
                      <div>Pay ₹{CONSULTATION_FEE} Online (Razorpay)</div>
                      <span className="text-[10px] font-normal text-ink-muted">UPI, Cards &amp; Netbanking</span>
                    </div>
                  </label>

                  <label
                    className={`p-3.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all ${
                      paymentMode === "later"
                        ? "border-gold-500 bg-amber-50/70 font-bold text-ink-dark"
                        : "border-border-mid bg-surface-warm text-ink-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name="consultPayment"
                      checked={paymentMode === "later"}
                      onChange={() => setPaymentMode("later")}
                      className="accent-gold-600"
                    />
                    <div>
                      <div>Request Callback / Pay Later</div>
                      <span className="text-[10px] font-normal text-ink-muted">Confirm slot with Dr. KAS team</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>Strictly Confidential Consultation</span>
              </div>

              <Button
                type="submit"
                size="lg"
                isLoading={loading}
                leftIcon={loading ? null : <Calendar className="w-4 h-4 text-gold-300" />}
                fullWidth={true}
                className="w-full"
              >
                {loading
                  ? "Processing..."
                  : paymentMode === "razorpay"
                  ? `Pay ₹${CONSULTATION_FEE} & Schedule Appointment`
                  : "Schedule Appointment"}
              </Button>
            </div>
          </form>
        )}

        {/* Consultation FAQ */}
        <Card variant="outlined" padding="lg" className="space-y-4">
          <h3 className="font-serif font-bold text-base text-ink-dark flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-gold-600" aria-hidden="true" />
            <span>What to Expect From Your Session</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 leading-relaxed text-xs text-ink-muted">
            <div>
              <strong className="text-ink-dark block mb-1">Empathetic, Guilt-Free Dialogue:</strong>
              We do not count rigid calories or prescribe unsustainable deprivations. We examine routines, work rhythms, and emotional triggers.
            </div>
            <div>
              <strong className="text-ink-dark block mb-1">Tailored Whole Food Swaps:</strong>
              Receive actionable, practical recommendations incorporating millets, seeds, and dry fruits into your family's weekly menu.
            </div>
          </div>
        </Card>
      </Container>
    </div>
  );
}