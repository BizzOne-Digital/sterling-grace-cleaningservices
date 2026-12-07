import { Suspense } from "react";
import { BookingsManager } from "@/components/admin/bookings-manager";
import { Spinner } from "@/components/admin/ui";

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <BookingsManager />
    </Suspense>
  );
}
