import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProsePage } from "@/components/content/ProsePage";
import { formatPostDate, POSTS, PostBody, postBySlug } from "@/features/blog";
import styles from "../blog.module.css";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return POSTS.map((p) => ({ slug: p.slug }));
}

/** Only the posts above exist; any other address is a 404. */
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  if (!post) return { title: "Not found" };
  return { title: post.title, description: post.description, openGraph: { title: post.title, description: post.description, type: "article" } };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  return (
    <ProsePage eyebrow={post.tag} title={post.title} meta={`${formatPostDate(post.date)} · ${post.minutes} min read`} lead={post.description}>
      <PostBody blocks={post.body} />
      <Link href="/blog" className={styles.back}>← All guides</Link>
    </ProsePage>
  );
}
