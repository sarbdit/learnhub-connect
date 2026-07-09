import { useApp } from "@/lib/app-settings";
import { MessageCircle } from "lucide-react";

export function FloatingWhatsApp() {
  const { institution } = useApp();
  const number = institution?.whatsapp || institution?.hotline || "01612418485";
  const intl = number.replace(/[^0-9]/g, "").replace(/^0/, "880");
  return (
    <a
      href={`https://wa.me/${intl}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className="no-print fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-success text-success-foreground shadow-elegant transition-transform hover:scale-110"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
