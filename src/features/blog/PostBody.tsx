import type { Block } from "./posts";

/** Renders a post's blocks; React escapes all text. */
export function PostBody({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if ("h" in b) return <h2 key={i}>{b.h}</h2>;
        if ("p" in b) return <p key={i}>{b.p}</p>;
        return (
          <ul key={i}>
            {b.list.map((item) => <li key={item}>{item}</li>)}
          </ul>
        );
      })}
    </>
  );
}
