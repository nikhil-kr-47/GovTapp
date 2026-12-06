import crypto from 'crypto';

//Secret generation for webhooks
/**
 * Generates a unique cryptographic signing secret for an organization.
 * Example: whsec_4f8a9c12...
 */
export function generateWebhookSecret(){
    return `whsec_${crypto.randomBytes(32).toString('hex')}`;
}

/**
 * Signs a webhook payload using HMAC-SHA256 with a timestamp to prevent replay attacks.
 * Header format: "t=<unix_seconds>,v1=<hmac_hex>"
 */
export function signWebhookPayload(payloadObj,secretKey,timestamp=Math.floor(Date.now()/1000)){
    const payloadString= typeof payloadObj === "string" ? payloadObj : JSON.stringify(payloadObj);
    const signedContent=`${timestamp}.${payloadString}`;

    const signature=crypto.createHmac("sha256",secretKey).update(signedContent).digest("hex");

    return `t=${timestamp},v1=${signature}`;
}