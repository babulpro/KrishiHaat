import { AlertTriangle } from "lucide-react";
import { PaymentResult } from "@/components/payment/payment-result";

export const metadata = { title: "Payment Failed" };

export default function PaymentFailPage() {
  return (
    <PaymentResult
      icon={AlertTriangle}
      tone="danger"
      title="Payment failed"
      message="We could not complete your payment. No confirmed order was placed. Please try again or choose another batch."
      actions={[
        { href: "/batches", label: "Try again" },
        { href: "/", label: "Go home", variant: "outline" },
      ]}
    />
  );
}
