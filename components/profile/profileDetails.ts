/** The details members can edit about themselves. */
export interface ProfileDetails {
  name: string;
  phone: string;
  college: string;
  department: string;
  graduationYear: string;
  github: string;
  linkedin: string;
  portfolio: string;
}

export const EMPTY_DETAILS: ProfileDetails = {
  name: "",
  phone: "",
  college: "",
  department: "",
  graduationYear: "",
  github: "",
  linkedin: "",
  portfolio: "",
};

/** How many of the details are filled in, and out of how many. */
export function countFilled(details: ProfileDetails): { filled: number; total: number } {
  const values = Object.values(details);
  return { filled: values.filter((value) => String(value ?? "").trim().length > 0).length, total: values.length };
}
