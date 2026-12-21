import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import { PaymentResult } from "@/components/payment/payment-result";
import { PaymentSuccessStatus } from "@/components/payment/payment-success-status";

export const metadata = { title: "Payment Successful" };

async function SuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; tran_id?: string }>;
}) {
  const sp = await searchParams;
  const ref = sp.session_id || sp.tran_id;
  return (
    <PaymentResult
      icon={CheckCircle2}
      tone="success"
      title="Payment successful"
      message="Your pre-order payment was received. We’ll show the latest order status below as soon as it’s available."
      detail={ref ? `Reference: ${ref}` : undefined}
      actions={[
        { href: "/dashboard/user/orders", label: "View my orders" },
        { href: "/batches", label: "Browse more batches", variant: "outline" },
      ]}
    >
      <PaymentSuccessStatus sessionId={sp.session_id} tranId={sp.tran_id} />
    </PaymentResult>
  );
}

export default function PaymentSuccessPage(props: {
  searchParams: Promise<{ session_id?: string; tran_id?: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-4 py-20 text-sm text-muted">Loading...</div>}>
      <SuccessContent {...props} />
    </Suspense>
  );
}
