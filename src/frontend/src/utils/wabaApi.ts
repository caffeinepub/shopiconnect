import type { WhatsAppSettings } from "../backend";

export const WABA_SEND_URL = "https://theultimate.io/WAApi/send";

/**
 * Build URL-encoded form body for a plain text message.
 */
export function buildTextPayload(
  settings: WhatsAppSettings,
  mobile: string,
  msg: string,
): string {
  const params = new URLSearchParams({
    userid: settings.userId,
    password: settings.password,
    wabaNumber: settings.wabaNumber,
    mobile,
    msg,
    msgType: "text",
    sendMethod: "quick",
    output: "json",
  });
  return params.toString();
}

/**
 * Build URL-encoded form body for a template message.
 * Optionally pass `params` as an array of positional variables.
 */
export function buildTemplatePayload(
  settings: WhatsAppSettings,
  mobile: string,
  templateName: string,
  params?: string[],
): string {
  const body: Record<string, string> = {
    userid: settings.userId,
    password: settings.password,
    wabaNumber: settings.wabaNumber,
    mobile,
    msgType: "template",
    templateName,
    sendMethod: "quick",
    output: "json",
  };

  if (params && params.length > 0) {
    params.forEach((value, index) => {
      body[`param${index + 1}`] = value;
    });
  }

  return new URLSearchParams(body).toString();
}
