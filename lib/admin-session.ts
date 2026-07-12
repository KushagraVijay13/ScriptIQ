const encoder = new TextEncoder();

function base64UrlEncode(str: string): string {
  // Convert standard base64 to base64Url
  return btoa(str)
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }
  return atob(base64);
}

async function getHmacKey(secret: string): Promise<CryptoKey> {
  const keyData = encoder.encode(secret);
  return crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function createAdminToken(payload: any, secret: string): Promise<string> {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const data = base64UrlEncode(JSON.stringify(payload));
  const key = await getHmacKey(secret);
  
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${header}.${data}`)
  );
  
  const signatureBytes = new Uint8Array(signatureBuffer);
  let signatureStr = "";
  for (let i = 0; i < signatureBytes.length; i++) {
    signatureStr += String.fromCharCode(signatureBytes[i]);
  }
  const signature = base64UrlEncode(signatureStr);
  
  return `${header}.${data}.${signature}`;
}

export async function verifyAdminToken(token: string, secret: string): Promise<any | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, data, signature] = parts;
    const key = await getHmacKey(secret);
    
    const signatureStr = base64UrlDecode(signature);
    const signatureBytes = new Uint8Array(signatureStr.length);
    for (let i = 0; i < signatureStr.length; i++) {
      signatureBytes[i] = signatureStr.charCodeAt(i);
    }
    
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes,
      encoder.encode(`${header}.${data}`)
    );
    if (!isValid) return null;
    
    const payload = JSON.parse(base64UrlDecode(data));
    return payload;
  } catch (err) {
    return null;
  }
}
