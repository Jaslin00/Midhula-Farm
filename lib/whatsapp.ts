import { BRAND_CONFIG } from "./config";
import { Product } from "@/data/products";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || BRAND_CONFIG.contact.whatsappRaw;

/**
 * Builds a direct wa.me link with encoded prefilled message
 */
export function buildWhatsAppLink(message: string): string {
  const cleanNumber = WHATSAPP_NUMBER.replace(/[^0-9]/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Formats a product-specific enquiry message based on the active language
 */
export function getProductWhatsAppMessage(
  productName: string,
  lang: "en" | "ml" = "en",
): string {
  if (lang === "ml") {
    // ML: needs native review
    return `നമസ്കാരം Midhula Farm Hut, എനിക്ക് "${productName}" വാങ്ങാൻ താല്പര്യമുണ്ട്. ഇത് ഇപ്പോൾ ലഭ്യമാണോ? കൊറിയർ അയക്കാൻ സാധിക്കുമോ?`;
  }
  return `Hi Midhula Farm Hut, I'm interested in ${productName}. Is it available for courier shipping?`;
}

/**
 * General enquiry message based on active language
 */
export function getGeneralWhatsAppMessage(lang: "en" | "ml" = "en"): string {
  if (lang === "ml") {
    // ML: needs native review
    return `നമസ്കാരം Midhula Farm Hut, നിങ്ങളുടെ ഫാമിലെ ലഭ്യമായ മത്സ്യങ്ങളെയും കൊറിയർ ഷിപ്പിംഗിനെയും കുറിച്ച് അറിയാൻ താല്പര്യമുണ്ട്.`;
  }
  return `Hi Midhula Farm Hut, I'd like to know about available live fish and your courier shipping process.`;
}

/**
 * Filter-specific inquiry (e.g. from Find Your Fish selector)
 */
export function getCategoryEnquiryMessage(
  categoryName: string,
  lang: "en" | "ml" = "en",
): string {
  if (lang === "ml") {
    // ML: needs native review
    return `നമസ്കാരം Midhula Farm Hut, എനിക്ക് ${categoryName} ശേഖരത്തെക്കുറിച്ച് കൂടുതൽ വിവരങ്ങളും ലഭ്യതയും അറിയണം.`;
  }
  return `Hi Midhula Farm Hut, I'm looking for ${categoryName}. Could you share current availability and pricing?`;
}

export interface MultiItemOrderItem {
  product: Product;
  quantity: number;
}

/**
 * Formats a multi-product courier order message
 */
export function buildMultiItemOrderWhatsAppMessage(
  items: MultiItemOrderItem[],
  destinationPincode: string,
  lang: "en" | "ml" = "en",
): string {
  const cleanPincode =
    destinationPincode.trim() ||
    (lang === "ml" ? "സ്ഥലം നൽകിയിട്ടില്ല" : "Not specified");

  if (lang === "ml") {
    // ML: needs native review
    let msg = `നമസ്കാരം Midhula Farm Hut, താഴെ പറയുന്ന അലങ്കാര ജീവികൾ ഓർഡർ ചെയ്യാൻ താല്പര്യപ്പെടുന്നു:\n\n`;
    items.forEach((item, index) => {
      const name = item.product.name.ml || item.product.name.en;
      msg += `${index + 1}. ${name} (${item.product.unit}) x ${item.quantity}\n`;
    });
    msg += `\n📍 ഡെലിവറി പിൻകോഡ് / സ്ഥലം: ${cleanPincode}\n`;
    msg += `\nദയവായി ഇതിന്റെ ലഭ്യതയും, ആകെ തുകയും, കൊറിയർ അയക്കുന്ന ദിവസവും അറിയിക്കാമോ?`;
    return msg;
  }

  let msg = `Hi Midhula Farm Hut, I would like to order the following live stock for courier dispatch:\n\n`;
  items.forEach((item, index) => {
    msg += `${index + 1}. ${item.product.name.en} (${item.product.unit}) x ${item.quantity}\n`;
  });
  msg += `\n📍 Delivery Pincode / District: ${cleanPincode}\n`;
  msg += `\nCould you please confirm availability, total price, and next courier dispatch date?`;
  return msg;
}
