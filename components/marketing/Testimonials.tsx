"use client";

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Class 12 Student",
    school: "Delhi Public School",
    text: "ScriptIQ completely changed how I prepare for exams. I get instant feedback on my answers and know exactly which topics need attention. My scores improved by 23% in two months.",
    avatar: "PS",
  },
  {
    name: "Rajesh Kumar",
    role: "Mathematics Teacher",
    school: "Kendriya Vidyalaya",
    text: "I used to spend three to four hours evaluating 40 answer sheets. Now I finish in 15 minutes with consistent step marking and clear explanatory notes for every student.",
    avatar: "RK",
  },
  {
    name: "Arjun Mehta",
    role: "JEE Aspirant",
    school: "FIITJEE Delhi",
    text: "The subject-wise analytics helped me pinpoint weak chapters in Mechanics and Electrostatics. The feedback traces exactly where a derivation went off track.",
    avatar: "AM",
  },
  {
    name: "Dr. Sunita Patel",
    role: "Principal",
    school: "Greenwood International School",
    text: "We adopted ScriptIQ across upper grades. Faculty save hours every week on paper setting and grading while students receive structured reports the same day.",
    avatar: "SP",
  },
  {
    name: "Kavya Nair",
    role: "NEET Candidate",
    school: "Allen Career Institute",
    text: "Descriptive and short-answer checks catch subtle omissions in definitions and diagrams. My precision on Biology mock papers improved noticeably.",
    avatar: "KN",
  },
  {
    name: "Vikram Singh",
    role: "Undergraduate Student",
    school: "IIT Delhi",
    text: "Generating custom practice papers with Bloom's taxonomy coverage and reviewing worked answer keys made semester revision far more disciplined.",
    avatar: "VS",
  },
];

export function Testimonials() {
  return (
    <section className="py-24 border-b border-border">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-mono uppercase tracking-widest text-primary font-semibold mb-3">
            Educators &amp; Learners
          </p>
          <h2 className="section-title">
            Trusted across classrooms and exam prep cohorts.
          </h2>
          <p className="section-subtitle">
            Feedback from students, subject teachers, and school administrators using ScriptIQ daily.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between gap-6"
            >
              <blockquote className="text-sm text-foreground/90 leading-relaxed">
                &ldquo;{t.text}&rdquo;
              </blockquote>

              <figcaption className="flex items-center gap-3 pt-4 border-t border-border">
                <div className="w-9 h-9 rounded-lg border border-border bg-secondary flex items-center justify-center text-foreground text-xs font-mono font-semibold shrink-0">
                  {t.avatar}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">{t.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {t.role} · {t.school}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
