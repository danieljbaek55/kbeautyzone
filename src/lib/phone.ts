/** "703-267-6669" → "tel:+17032676669" */
export const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, '')}`;
