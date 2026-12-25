"use client";

import { useId } from "react";
import { ROLE_LABEL, ROLES, roleAt, type Role } from "../../lib/roles";
import styles from "../WebsiteBuilder.module.css";
import { Text } from "./fields";

const EXAMPLE: Record<Role, string> = { bride: "e.g. Ananya", groom: "e.g. Kabir" };
const slug = (s: string, fallback: string) => s.trim().toLowerCase().replace(/[^a-z]/g, "") || fallback;

/**
 * The bride's and groom's first names, labelled by role, with a choice of whose name comes first.
 * Changing the order swaps the names (and, through onSwap, everything tied to each side), so a
 * name never ends up under the wrong label.
 */
export function CoupleNames({ first, one, two, onNames, onSwap }: {
  first: Role;
  one: string;
  two: string;
  onNames: (one: string, two: string) => void;
  onSwap: () => void;
}) {
  const id = useId();
  const second = roleAt(first, 2);
  return (
    <>
      <div className={styles.field}>
        <span className="field-label" id={id}>Whose name comes first?</span>
        <div className={styles.addRow} style={{ marginTop: 8 }} role="radiogroup" aria-labelledby={id}>
          {ROLES.map((r) => (
            <button key={r} type="button" role="radio" aria-checked={first === r} className={`pill ${first === r ? "on" : ""}`}
              onClick={() => first !== r && onSwap()}>
              {ROLE_LABEL[r]} first
            </button>
          ))}
        </div>
      </div>
      <div className="row">
        <Text label={`${ROLE_LABEL[first]}'s first name`} placeholder={EXAMPLE[first]} value={one} onChange={(v) => onNames(v, two)} />
        <Text label={`${ROLE_LABEL[second]}'s first name`} placeholder={EXAMPLE[second]} value={two} onChange={(v) => onNames(one, v)} />
      </div>
      <p className={styles.hint}>
        Shown in this order on your page and in its web address: <b>{slug(one, first)}-weds-{slug(two, second)}</b>
      </p>
    </>
  );
}
