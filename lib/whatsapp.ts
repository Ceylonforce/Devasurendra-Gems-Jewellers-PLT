export const WHATSAPP_NUMBER = "94767686389";
export const DEFAULT_SITE_URL = "https://www.devasurendrajewellers.com";

export function getSiteOrigin(origin?: string): string {
  if (origin) {
    return origin.replace(/\/+$/, "");
  }
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  return (envUrl || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export function getProductUrl(
  productId: string | number,
  origin?: string
): string {
  return `${getSiteOrigin(origin)}/products/${encodeURIComponent(String(productId))}`;
}

export function resolveCartItemProductId(item: {
  id: string;
  productId?: string;
  metal?: string;
}): string {
  if (item.productId) {
    return String(item.productId);
  }
  if (item.metal && item.id.endsWith(`-${item.metal}`)) {
    return item.id.slice(0, -(item.metal.length + 1));
  }
  return item.id;
}

export interface SingleProductWhatsAppParams {
  id: string | number;
  name: string;
  category?: string;
  gem?: string;
  metal?: string;
  ringSize?: string;
  description?: string;
  quantity: number;
  origin?: string;
}

export function buildSingleProductWhatsAppUrl(
  params: SingleProductWhatsAppParams
): string {
  const productUrl = getProductUrl(params.id, params.origin);
  const categoryLine = `💎 Category: ${params.category || "Jewellery"}${
    params.gem ? ` (${params.gem})` : ""
  }`;

  const lines = [
    "Hello Devasurendra Gems & Jewellers,",
    "",
    "I am interested in ordering this piece:",
    "",
    `✨ Product: ${params.name}`,
    `🆔 Product ID: #${params.id}`,
    categoryLine,
    ...(params.metal ? [`🪙 Metal: ${params.metal}`] : []),
    ...(params.ringSize ? [`💍 Ring Size: ${params.ringSize}`] : []),
    `🔢 Quantity: ${params.quantity}`,
    `🔗 Product Link: ${productUrl}`,
    ...(params.description ? [`📝 Details: ${params.description}`] : []),
    "",
    "Please confirm availability and assist me with securing this piece. Thank you!",
  ];

  const message = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
}

export interface CartWhatsAppItem {
  id: string;
  productId?: string;
  name: string;
  category: string;
  gem?: string;
  metal: string;
  ringSize?: string;
  description?: string;
  quantity: number;
}

export function buildCartWhatsAppUrl(
  items: CartWhatsAppItem[],
  origin?: string
): string {
  const itemsDetails = items
    .map((item, idx) => {
      const pid = resolveCartItemProductId(item);
      const url = getProductUrl(pid, origin);
      const itemLines = [
        `[${idx + 1}] ${item.name} (ID: #${pid})`,
        `   • Category: ${item.category}${item.gem ? ` (${item.gem})` : ""}`,
        `   • Metal: ${item.metal}`,
        ...(item.ringSize ? [`   • Ring Size: ${item.ringSize}`] : []),
        `   • Quantity: ${item.quantity}`,
        `   • Link: ${url}`,
        ...(item.description ? [`   • Details: ${item.description}`] : []),
      ];
      return itemLines.join("\n");
    })
    .join("\n\n");

  const message = encodeURIComponent(
    `Hello Devasurendra Gems & Jewellers,\n\n` +
      `I would like to inquire about purchasing the following pieces from your collection:\n\n` +
      `${itemsDetails}\n\n` +
      `Please confirm availability and pricing for these pieces. Thank you!`
  );

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
}

export interface ServiceInquiryWhatsAppParams {
  serviceName: string;
  note?: string;
}

export function buildServiceInquiryWhatsAppUrl(
  params: ServiceInquiryWhatsAppParams
): string {
  const lines = [
    "Hello Devasurendra Gems & Jewellers,",
    "",
    `I would like to inquire about: ${params.serviceName}`,
    ...(params.note ? [`Details: ${params.note}`] : []),
    "",
    "Please let me know how we can proceed. Thank you!",
  ];

  const message = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
}

export interface FeedbackWhatsAppParams {
  rating: number;
  topic: string;
  name?: string;
  message: string;
}

export function buildFeedbackWhatsAppUrl(
  params: FeedbackWhatsAppParams
): string {
  const clampedRating = Math.max(1, Math.min(5, Math.round(params.rating)));
  const stars = `${"★".repeat(clampedRating)}${"☆".repeat(5 - clampedRating)}`;
  const clientName = params.name?.trim() || "DGJ Client";

  const lines = [
    "Hello Devasurendra Gems & Jewellers,",
    "",
    "I would like to share my client feedback:",
    "",
    `Rating: ${stars} (${clampedRating}/5)`,
    `Topic: ${params.topic}`,
    `Client: ${clientName}`,
    `Feedback: ${params.message.trim()}`,
    "",
    "Thank you!",
  ];

  const encoded = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}
