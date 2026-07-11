"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Class 12 Student",
    school: "Delhi Public School",
    rating: 5,
    text: "ScriptIQ completely changed how I prepare for exams. I get instant feedback on my answers and know exactly which topics need more attention. My scores improved by 23% in just 2 months!",
    avatar: "PS",
    color: "from-blue-500 to-blue-600",
  },
  {
    name: "Mr. Rajesh Kumar",
    role: "Mathematics Teacher",
    school: "Kendriya Vidyalaya",
    rating: 5,
    text: "I used to spend 3-4 hours evaluating 40 answer sheets. Now it takes 15 minutes and the accuracy is remarkable. The detailed feedback it provides is better than what I'd write manually.",
    avatar: "RK",
    color: "from-teal-500 to-teal-600",
  },
  {
    name: "Arjun Mehta",
    role: "JEE Aspirant",
    school: "FIITJEE Delhi",
    rating: 5,
    text: "The subject-wise analytics helped me identify my weak areas in Physics. The AI feedback is incredibly detailed and actually explains why answers are wrong. Best tool for competitive exam prep!",
    avatar: "AM",
    color: "from-purple-500 to-purple-600",
  },
  {
    name: "Dr. Sunita Patel",
    role: "Principal",
    school: "Greenwood International School",
    rating: 5,
    text: "We implemented ScriptIQ across all grades. Teachers are more productive, students get faster feedback, and we have detailed analytics to improve our curriculum. Highly recommend!",
    avatar: "SP",
    color: "from-rose-500 to-rose-600",
  },
  {
    name: "Kavya Nair",
    role: "NEET Candidate",
    school: "Allen Career Institute",
    rating: 5,
    text: "Biology evaluations are so detailed! The AI catches nuances in descriptive answers that I didn't expect. My understanding of complex concepts improved tremendously.",
    avatar: "KN",
    color: "from-amber-500 to-amber-600",
  },
  {
    name: "Vikram Singh",
    role: "Undergraduate Student",
    school: "IIT Delhi",
    rating: 5,
    text: "Used it for my semester exam preparation. The personalized recommendations are spot-on. The analytics dashboard gives a clear picture of where you stand. Absolutely worth it!",
    avatar: "VS",
    color: "from-green-500 to-green-600",
  },
];

export function Testimonials() {
  return (
    <section className="py-24 bg-gradient-to-br from-slate-50 to-blue-50/20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-title"
          >
            Loved by <span className="gradient-text">Students & Teachers</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="section-subtitle mx-auto text-center"
          >
            See what our community says about ScriptIQ
          </motion.p>
        </div>

        {/* Testimonials grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="bg-card text-card-foreground rounded-2xl border border-border p-6 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 duration-300"
            >
              {/* Quote icon */}
              <Quote className="h-6 w-6 text-primary/30 mb-4" />

              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, j) => (
                  <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              {/* Text */}
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                &ldquo;{t.text}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}
                >
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                  <p className="text-xs text-muted-foreground">{t.school}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
