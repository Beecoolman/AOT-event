import { redirect } from "next/navigation";

/** Legacy review form route — keep bookmark compatibility. */
export default function AdminReviewRedirect() {
  redirect("/admin/claims");
}
