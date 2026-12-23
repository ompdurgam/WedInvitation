import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/content/ProsePage";
import { formatPostDate, POSTS } from "@/features/blog";
import styles from "./blog.module.css";

export const metadata: Metadata = {
  title: "Blogs",
  description: "Guides for wedding invitations, websites, wording and RSVPs.",
};

export default function BlogPage() {
  const posts = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <ProsePage eyebrow="Blogs" title="Wedding guides" lead="Practical tips for invitations, wording, websites and guests.">
      <ul className={styles.list}>
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className={styles.card}>
              <span className={styles.tag}>{p.tag}</span>
              <h2>{p.title}</h2>
              <p>{p.description}</p>
              <small>{formatPostDate(p.date)} · {p.minutes} min read</small>
            </Link>
          </li>
        ))}
      </ul>
    </ProsePage>
  );
}
