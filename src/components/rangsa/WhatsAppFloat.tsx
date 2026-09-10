import { site, whatsappLink, whatsappMessages } from "@/lib/site";

export function WhatsAppFloat() {
  if (!site.whatsapp) return null;

  return (
    <a
      href={whatsappLink(whatsappMessages.general)}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="Chat with RangSa on WhatsApp"
      className="fixed bottom-5 left-5 z-40 grid h-12 w-12 place-items-center rounded-full border border-gold/50 bg-background/95 text-maroon shadow-[var(--shadow-lift)] backdrop-blur transition-colors duration-500 hover:border-maroon sm:bottom-7 sm:left-7"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="currentColor">
        <path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.42 1.28 4.86L2 22l5.3-1.32a9.9 9.9 0 0 0 4.74 1.2c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm0 18.1c-1.5 0-2.92-.4-4.16-1.12l-.3-.18-3.14.78.8-3.06-.2-.32a8.13 8.13 0 0 1-1.24-4.24c0-4.49 3.65-8.14 8.14-8.14 4.49 0 8.14 3.65 8.14 8.14 0 4.49-3.65 8.14-8.04 8.14Zm4.5-6.08c-.24-.12-1.46-.72-1.68-.8-.22-.08-.38-.12-.54.12-.16.24-.62.8-.76.96-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.42-1.34-1.66-.14-.24-.02-.38.1-.5.12-.12.26-.3.38-.46.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.34-.74-1.82-.2-.48-.4-.42-.54-.42h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.7 2.7 4.12 3.68.58.24 1.02.38 1.38.5.6.18 1.14.16 1.56.1.46-.06 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
      </svg>
    </a>
  );
}
