import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

interface WhatsAppButtonProps {
  productName: string;
  productCode: string;
  label?: string;
  customMessage?: string;
  className?: string;
}

const WHATSAPP_NUMBER = "966500000000"; // Replace with actual number

const WhatsAppButton = ({
  productName,
  productCode,
  label = "طلب عبر WhatsApp",
  customMessage,
  className = "",
}: WhatsAppButtonProps) => {
  const message = encodeURIComponent(
    customMessage || `أهلاً عمو، أريد شراء ${productName} - كود: ${productCode}. هل هو متوفر؟`
  );
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`btn-whatsapp ${className}`}
    >
      <MessageCircle size={22} />
      <span>{label}</span>
    </motion.a>
  );
};

export default WhatsAppButton;
