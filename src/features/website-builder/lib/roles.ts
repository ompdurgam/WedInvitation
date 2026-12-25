// Who is the bride and who is the groom in a couple's two name fields. No React, so it can be tested.

export const ROLES = ["bride", "groom"] as const;
export type Role = (typeof ROLES)[number];

/** The role of the first name (p1 / one); the second name is the other. Older pages have none: bride first. */
export const firstRoleOf = (v: { firstRole?: Role }): Role => (v.firstRole === "groom" ? "groom" : "bride");

/** Role of the name in slot 1 or 2. */
export const roleAt = (first: Role, slot: 1 | 2): Role => (slot === 1 ? first : first === "bride" ? "groom" : "bride");

export const ROLE_LABEL: Record<Role, string> = { bride: "Bride", groom: "Groom" };

/** Example parents' line for each side. */
export const PARENTS_HINT: Record<Role, string> = {
  bride: "Daughter of Mrs. Meera & Mr. Rajesh Mehta",
  groom: "Son of Mrs. Kavita & Mr. Anil Kapoor",
};
