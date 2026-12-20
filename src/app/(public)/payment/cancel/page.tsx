import { XCircle } from "lucide-react";
import { PaymentResult } from "@/components/payment/payment-result";

export const metadata = { title: "Payment Cancelled" };

export default function PaymentCancelPage() {
  return (
    <PaymentResult
      icon={XCircle}
      tone="warning"
      title="Payment cancelled"
      message="Your payment was cancelled and no charge was completed. Your pre-order was not confirmed. You can go back and try again when ready."
      actions={[
        { href: "/batches", label: "Back to batches" },
        { href: "/", label: "Go home", variant: "outline" },
      ]}
    />
  );
}
