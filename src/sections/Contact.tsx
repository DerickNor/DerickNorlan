import SectionTitle from "@/components/ui/SectionTitle";

export default function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-6xl px-6 py-32">
      <SectionTitle>Contact</SectionTitle>
      <p className="text-lg text-muted">
        Interested in working together?{" "}
        <a href="mailto:you@example.com" className="text-fg underline underline-offset-4 hover:text-accent">
          you@example.com
        </a>
      </p>
    </section>
  );
}
