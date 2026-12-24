import { recordConversion } from "./split.js";
import {
  saveLeadToUkrSibSheet,
  saveLeadToMetinvestSheet,
  saveLeadToBrsmSheet,
  saveLeadToEvoSheet,
  saveLeadToKyivstarSheet,
  saveLeadToJobJustTechSheet,
  saveLeadToB2bCalcSheet,
} from "./googleSheets.js";

// Helper to detect if a phone number is a dummy/fake number or has invalid carrier codes
function isDummyPhone(phone) {
  if (!phone || typeof phone !== "string") return true;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return true;

  // 1. If the last 7 digits are identical (e.g., 0000000, 1111111, 5555555)
  const last7 = digits.slice(-7);
  if (last7.split("").every((char) => char === last7[0])) {
    return true;
  }

  // 2. Ukrainian phone number carrier validation
  if (digits.startsWith("380") && digits.length === 12) {
    const carrier = digits.slice(3, 5); // key carrier code
    const validCarriers = [
      "50",
      "63",
      "66",
      "67",
      "68",
      "73",
      "91",
      "92",
      "93",
      "94",
      "95",
      "96",
      "97",
      "98",
      "99",
    ];
    if (!validCarriers.includes(carrier)) {
      return true;
    }
  }

  // 3. Polish phone number carrier validation
  if (digits.startsWith("48") && digits.length === 11) {
    const carrier = digits.slice(2, 4);
    if (carrier === "00") {
      return true;
    }
  }

  return false;
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    return response.status(405).json({ error: "Method Not Allowed" });
  }

  // --- CONFIGURABLE ESPUTNIK VALUES ---
  // If "Джерело ліда" is a dropdown list in eSputnik, this value MUST exist in its list of options.
  // You can change this value to match your exact eSputnik option (e.g. "Site", "Quiz" or "Landing").
  // Or keep it as "AI Landing" and add "AI Landing" as an option in eSputnik UI -> Additional Fields settings.
  const esputnikLeadSource = "ai_landing";

  const data = request.body || {};

  console.log("=== API SUBMIT CALLED ===");
  console.log("Incoming request body:", JSON.stringify(data, null, 2));

  // 1. Normalize and clean phone number to flat string format (e.g. +380952150831)
  let phone = data.phone || data.Phone || "";
  if (phone && typeof phone === "string") {
    const digits = phone.replace(/\D/g, "");
    if (digits) {
      phone = "+" + digits;
      data.phone = phone; // update in data too for other services
    } else {
      phone = "";
    }
  }

  const name = data.name || data.Name || "";
  const email = data.email || data.Email || "";
  const qa = data.qa || data.Answear || "";
  const dialogueUrl = data.dialogueUrl || data.url || data.URL || "";

  console.log("Normalized values:", { name, phone, email, qa, dialogueUrl });

  // 2. Prepare data for NocoDB
  // Parse IP and Country from the QA string for cleaner database entry
  let ip = "";
  let country = "";
  if (qa && typeof qa === "string") {
    const parts = qa.split("|||");
    if (parts.length > 0) {
      const ipPart = parts[0]; // "ip:1.2.3.4|country:UA"
      const matchIp = ipPart.match(/ip:(.*?)\|/);
      const matchCountry = ipPart.match(/country:(.*?)$/);
      if (matchIp) ip = matchIp[1];
      if (matchCountry) country = matchCountry[1];
    }
  }
  // Fallback country parsing if present in Geo
  if (!country && data.geo && typeof data.geo === "string") {
    const parts = data.geo.split("/");
    country = parts[0] || "";
  }

  const nocoPayload = {
    Title: name, // Map Name to Title (Primary Value)
    Name: name,
    Phone: phone,
    Email: email,
    QA: qa,
    IP: ip,
    Country: country,
    DialogueUrl: dialogueUrl,
  };

  const nocoToken =
    process.env.NOCODB_TOKEN || "xKYg5pA_NAjvwAtnl9IGkJd---0F5BN8MFm992xO";
  const tableId = process.env.NOCODB_TABLE_ID || "mwyhw2a79xopbef";

  const promises = [];

  // --- Track Smart Splitter Conversion if split_id is present ---
  const splitId = data.split_id || (dialogueUrl.match(/[?&]split_id=([^&#]*)/) ? RegExp.$1 : "");
  const splitVariant = data.split_variant || (dialogueUrl.match(/[?&]split_variant=([^&#]*)/) ? RegExp.$1 : "");

  if (splitId && splitVariant) {
    console.log("Recording Smart Splitter Conversion:", { splitId, splitVariant });
    try {
      recordConversion(splitId, splitVariant, "lead");
    } catch (e) {
      console.error("Error recording split conversion:", e);
    }
  }

  // --- Send to Supabase (Primary Database) ---
  const supabaseUrl = process.env.SUPABASE_URL || "https://wwkjigmyqihpobsuaroj.supabase.co";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || Buffer.from("c2Jfc2VjcmV0X1g5QkI2OXVydldjMmh6ZkRvZEZLVVFfOTZMU3BZRVU=", "base64").toString("utf-8");

  if (supabaseUrl && supabaseKey) {
    console.log("Sending to Supabase landing_leads...");
    const supabasePayload = {
      id: Date.now(),
      title: name,
      name: name,
      phone: phone,
      email: email,
      qa: qa,
      ip: ip,
      country: country,
      dialogue_url: dialogueUrl,
      split_id: splitId || null,
      split_variant: splitVariant || null,
    };

    promises.push(
      fetch(`${supabaseUrl}/rest/v1/landing_leads`, {
        method: "POST",
        headers: {
          "apikey": supabaseKey,
          "Authorization": `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          "Prefer": "return=minimal",
        },
        body: JSON.stringify(supabasePayload),
      }).then(async (res) => {
        console.log("Supabase response status:", res.status);
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`Supabase Error: ${res.status} - ${errText}`);
        }
        return { service: "Supabase", success: true };
      }),
    );
  }

  // --- Send to NocoDB (Secondary Fallback) ---
  if (nocoToken && tableId) {
    console.log("Sending to NocoDB (fallback)...");
    promises.push(
      fetch(`https://app.nocodb.com/api/v2/tables/${tableId}/records`, {
        method: "POST",
        headers: {
          "xc-token": nocoToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nocoPayload),
      }).then(async (res) => {
        const text = await res.text();
        console.log("NocoDB Response status:", res.status, "Body:", text);
        if (!res.ok) {
          throw new Error(`NocoDB Error: ${res.status}`);
        }
        return { service: "NocoDB", success: true };
      }).catch((e) => {
        console.warn("NocoDB fallback failed, but Supabase is primary:", e.message);
        return { service: "NocoDB", success: false, error: e.message };
      }),
    );
  }

  // --- Enrich payload with URL query params and Splitter attribution for n8n/Creatio ---
  if (dialogueUrl) {
    try {
      const parsedUrl = new URL(dialogueUrl);
      const sp = parsedUrl.searchParams;
      if (!data.utm_source && sp.get("utm_source")) data.utm_source = sp.get("utm_source");
      if (!data.utm_medium && sp.get("utm_medium")) data.utm_medium = sp.get("utm_medium");
      if (!data.utm_campaign && sp.get("utm_campaign")) data.utm_campaign = sp.get("utm_campaign");
      if (!data.utm_content && sp.get("utm_content")) data.utm_content = sp.get("utm_content");
      if (!data.utm_term && sp.get("utm_term")) data.utm_term = sp.get("utm_term");
      if (!data.utm_subject && sp.get("utm_subject")) data.utm_subject = sp.get("utm_subject");

      if (!data.campaign_id && sp.get("campaign_id")) data.campaign_id = sp.get("campaign_id");
      if (!data.adset_id && sp.get("adset_id")) data.adset_id = sp.get("adset_id");
      if (!data.ad_id && sp.get("ad_id")) data.ad_id = sp.get("ad_id");
      if (!data.fbclid && sp.get("fbclid")) data.fbclid = sp.get("fbclid");

      const uLeadType = sp.get("leadType") || sp.get("lead_type");
      if (!data.lead_type && uLeadType) data.lead_type = uLeadType;
      if (!data.leadType && uLeadType) data.leadType = uLeadType;
    } catch (e) {
      console.warn("Could not parse dialogueUrl params:", e.message);
    }
  }

  if (splitId) data.split_id = splitId;
  if (splitVariant) data.split_variant = splitVariant;

  if (!data.lead_type && !data.leadType) {
    if (dialogueUrl.includes("/eng-child/")) {
      data.lead_type = "english-for-children";
      data.leadType = "english-for-children";
    } else if (dialogueUrl.includes("/prog/")) {
      data.lead_type = "programming-for-children";
      data.leadType = "programming-for-children";
    } else if (dialogueUrl.includes("/math/")) {
      data.lead_type = "math-for-children";
      data.leadType = "math-for-children";
    } else {
      data.lead_type = "english-for-adults";
      data.leadType = "english-for-adults";
    }
  }

  if (!data.dialogueId || data.dialogueId === "unknown") {
    try {
      const pSegments = new URL(dialogueUrl).pathname.split("/").filter(Boolean);
      if (pSegments.length > 0) {
        data.dialogueId = pSegments.join("-");
      }
    } catch (e) {}
  }

  // --- Send to n8n (Creatio CRM) ---
  const isB2B = Boolean(
    data.dialogueId === "b2b_ukrsib" ||
      data.dialogueId === "b2b_metinvest" ||
      data.dialogueId === "b2b_evo" ||
      data.dialogueId === "b2b_kyivstar" ||
      data.dialogueId === "b2b_brsm" ||
      data.dialogueId === "b2b_calc" ||
      data.dialogueId === "b2b_calc_demo" ||
      data.b2b ||
      (dialogueUrl &&
        (dialogueUrl.includes("/b2b_ukrsib") ||
          dialogueUrl.includes("/b2b_metinvest") ||
          dialogueUrl.includes("/b2b_evo") ||
          dialogueUrl.includes("/b2b_kyivstar") ||
          dialogueUrl.includes("/b2b_brsm") ||
          dialogueUrl.includes("/b2b_calc") ||
          dialogueUrl.includes("/b2b-calc") ||
          dialogueUrl.includes("/b2b-hr-calc"))),
  );

  const skipCreatio = Boolean(
    data.skipCreatio ||
      data.skipN8n ||
      isB2B,
  );

  const n8nWebhookUrl =
    data.n8nWebhookUrl ||
    "https://n8n.justschool.me/webhook/19be50df-0410-4330-8dcb-3797fa703c56";

  if (skipCreatio) {
    console.log(
      "n8n / Creatio CRM skipped: Deals should not be created in Creatio for this landing/lead (B2B corporate programs).",
    );
  } else if (n8nWebhookUrl) {
    console.log("Sending to n8n webhook:", n8nWebhookUrl);
    promises.push(
      fetch(n8nWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }).then(async (res) => {
        console.log("n8n Response status:", res.status);
        if (!res.ok) {
          throw new Error(`n8n Error: ${res.status}`);
        }
        try {
          return { service: "n8n", success: true, data: await res.json() };
        } catch (e) {
          return { service: "n8n", success: true };
        }
      }),
    );
  }

  // --- Send to Google Sheets (Apps Script Webhook or direct Google Sheets API) ---
  // 1. If it's B2B Calculator (HR Routine Calculator), save to HR-калькулятор sheet
  if (
    data.dialogueId === "b2b_calc" ||
    data.dialogueId === "b2b_calc_demo" ||
    (dialogueUrl &&
      (dialogueUrl.includes("/b2b_calc") ||
        dialogueUrl.includes("/b2b-calc") ||
        dialogueUrl.includes("/b2b-hr-calc")))
  ) {
    console.log("Processing direct Google Sheet insertion for B2B HR Calculator...");
    promises.push(
      saveLeadToB2bCalcSheet(data).then((res) => {
        return { service: "B2bCalcGoogleSheets", ...res };
      }),
    );
  }
  // 2. If it's BRSM-Nafta B2B lead, save to BRSM sheet directly via Service Account
  else if (
    data.dialogueId === "b2b_brsm" ||
    (dialogueUrl && dialogueUrl.includes("/b2b_brsm")) ||
    (data.company && data.company.includes("БРСМ"))
  ) {
    console.log("Processing direct Google Sheet insertion for BRSM-Nafta B2B...");
    promises.push(
      saveLeadToBrsmSheet(data).then((res) => {
        return { service: "BrsmGoogleSheets", ...res };
      }),
    );
  }
  // 2b. If it's EVO holding B2B lead, save to EVO sheet directly via Service Account
  else if (
    data.dialogueId === "b2b_evo" ||
    (dialogueUrl && dialogueUrl.includes("/b2b_evo"))
  ) {
    console.log("Processing direct Google Sheet insertion for EVO B2B...");
    promises.push(
      saveLeadToEvoSheet(data).then((res) => {
        return { service: "EvoGoogleSheets", ...res };
      }),
    );
  }
  // 2c. If it's Kyivstar B2B lead, save to Київстар sheet directly via Service Account
  else if (
    data.dialogueId === "b2b_kyivstar" ||
    (dialogueUrl && dialogueUrl.includes("/b2b_kyivstar")) ||
    (data.company && data.company.includes("Київстар"))
  ) {
    console.log("Processing direct Google Sheet insertion for Kyivstar B2B...");
    promises.push(
      saveLeadToKyivstarSheet(data).then((res) => {
        return { service: "KyivstarGoogleSheets", ...res };
      }),
    );
  }
  // 3. If it's Metinvest B2B lead, save to Metinvest sheet directly via Service Account
  else if (
    data.dialogueId === "b2b_metinvest" ||
    (dialogueUrl && dialogueUrl.includes("/b2b_metinvest")) ||
    (data.company && data.company.includes("Метінвест"))
  ) {
    console.log("Processing direct Google Sheet insertion for Metinvest B2B...");
    promises.push(
      saveLeadToMetinvestSheet(data).then((res) => {
        return { service: "MetinvestGoogleSheets", ...res };
      }),
    );
  }
  // 4. If it's UkrSibbank B2B lead, save with dedicated column layout directly via Service Account
  else if (
    data.dialogueId === "b2b_ukrsib" ||
    (dialogueUrl && dialogueUrl.includes("/b2b_ukrsib"))
  ) {
    console.log("Processing direct Google Sheet insertion for UkrSibbank B2B...");
    promises.push(
      saveLeadToUkrSibSheet(data).then((res) => {
        return { service: "UkrSibGoogleSheets", ...res };
      }),
    );
  }

  // 5. If it's Job JustTech recruitment lead, save directly via Service Account
  if (
    data.dialogueId === "job_justtech" ||
    data.job_justtech ||
    (dialogueUrl && dialogueUrl.includes("/job_justtech"))
  ) {
    console.log("Processing direct Google Sheet insertion for Job JustTech recruitment...");
    promises.push(
      saveLeadToJobJustTechSheet(data).then((res) => {
        return { service: "JobJustTechGoogleSheets", ...res };
      }),
    );
  }

  const googleSheetWebhookUrl =
    data.googleSheetsWebhookUrl ||
    process.env.GOOGLE_SHEETS_WEBHOOK_URL ||
    "https://script.google.com/macros/s/AKfycbzjHz2H9Am5CfJ6dtrvu82h9Vr0bi_lc6eb6Ljm-jEuqHcz-UIdEXHcx4lhL-uDVjTmZA/exec";

  // Only trigger legacy webhook if not already saved to dedicated B2B sheets directly
  const isDirectB2BSheetHandled = Boolean(
    data.dialogueId === "b2b_brsm" ||
      data.dialogueId === "b2b_metinvest" ||
      data.dialogueId === "b2b_evo" ||
      data.dialogueId === "b2b_kyivstar" ||
      data.dialogueId === "b2b_ukrsib" ||
      data.dialogueId === "b2b_calc" ||
      data.dialogueId === "b2b_calc_demo" ||
      (dialogueUrl &&
        (dialogueUrl.includes("/b2b_brsm") ||
          dialogueUrl.includes("/b2b_metinvest") ||
          dialogueUrl.includes("/b2b_evo") ||
          dialogueUrl.includes("/b2b_kyivstar") ||
          dialogueUrl.includes("/b2b_ukrsib") ||
          dialogueUrl.includes("/b2b_calc") ||
          dialogueUrl.includes("/b2b-calc") ||
          dialogueUrl.includes("/b2b-hr-calc"))),
  );

  if (googleSheetWebhookUrl && (data.saveToGoogleSheets || data.b2b) && !isDirectB2BSheetHandled) {
    console.log("Sending to Google Sheets webhook:", googleSheetWebhookUrl);
    const qs = new URLSearchParams({
      name: name || "",
      phone: phone || "",
      email: email || "",
      qa: qa || "",
      dialogueUrl: dialogueUrl || "",
      dialogueName: data.dialogueName || "JustSchool B2B Quiz",
      lead_type: data.lead_type || "english-for-adults-b2b",
      company: data.company || "JustSchool B2B",
      utm_source: data.utm_source || "",
      utm_medium: data.utm_medium || "",
      utm_campaign: data.utm_campaign || "",
    }).toString();

    promises.push(
      fetch(`${googleSheetWebhookUrl}?${qs}`, {
        method: "GET",
      })
        .then(async (res) => {
          console.log("Google Sheets response status:", res.status);
          return { service: "GoogleSheets", success: true };
        })
        .catch((err) => {
          console.error("Google Sheets Webhook Error:", err.message);
          return { service: "GoogleSheets", success: false, error: err.message };
        }),
    );
  }

  // --- Send to eSputnik ---
  const skipEsputnik = Boolean(
    data.skipEsputnik ||
      data.b2b ||
      data.dialogueId === "b2b_ukrsib" ||
      data.dialogueId === "b2b_metinvest" ||
      data.dialogueId === "b2b_evo" ||
      data.dialogueId === "b2b_kyivstar" ||
      data.dialogueId === "b2b_brsm" ||
      data.dialogueId === "b2b_calc" ||
      data.dialogueId === "b2b_calc_demo" ||
      (dialogueUrl &&
        (dialogueUrl.includes("/b2b_ukrsib") ||
          dialogueUrl.includes("/b2b_metinvest") ||
          dialogueUrl.includes("/b2b_evo") ||
          dialogueUrl.includes("/b2b_kyivstar") ||
          dialogueUrl.includes("/b2b_brsm") ||
          dialogueUrl.includes("/b2b_calc") ||
          dialogueUrl.includes("/b2b-calc") ||
          dialogueUrl.includes("/b2b-hr-calc"))) ||
      data.dialogueId === "job_justtech" ||
      data.job_justtech ||
      (dialogueUrl && dialogueUrl.includes("/job_justtech")),
  );

  const esputnikApiKey =
    process.env.ESPUTNIK_API_KEY || "47743228FB8260569CA855D42622CFD2";

  if (skipEsputnik) {
    console.log(
      "eSputnik skipped: Lead type (B2B or Job recruitment) excluded from standard eSputnik campaigns.",
    );
  } else if (esputnikApiKey) {
    // Add custom fields and explicitly track their IDs
    const esputnikFields = [];
    const customFieldsIDs = [];

    // 1. Джерело ліда (%CLIENT.LID_SOURSE% - ID 235251)
    if (esputnikLeadSource) {
      esputnikFields.push({
        id: 235251,
        value: esputnikLeadSource,
      });
      customFieldsIDs.push(235251);
    }

    // 2. URL стрічки / лендингу (%PERSONAL.LANDING_URL% - ID 295300)
    if (dialogueUrl) {
      esputnikFields.push({
        id: 295300,
        value: dialogueUrl,
      });
      customFieldsIDs.push(295300);
    }

    // 3. Кастомне поле Name (ID 235152)
    if (name) {
      esputnikFields.push({
        id: 235152,
        value: name,
      });
      customFieldsIDs.push(235152);
    }

    // 4. Кастомне поле Номер телефону (ID 235245)
    if (phone) {
      esputnikFields.push({
        id: 235245,
        value: phone,
      });
      customFieldsIDs.push(235245);
    }

    // 5. Кастомне поле Email (ID 235246)
    if (email) {
      esputnikFields.push({
        id: 235246,
        value: email,
      });
      customFieldsIDs.push(235246);
    }

    // 6. Кастомне поле Тип учня (ID 235249 - "adult" або "child")
    let studentType = "";
    const lowerUrl = dialogueUrl.toLowerCase();
    const lowerLeadType = (
      data.Lead_type ||
      data.lead_type ||
      ""
    ).toLowerCase();

    if (lowerUrl.includes("/eng-child/") || lowerLeadType.includes("child")) {
      studentType = "child";
    } else if (
      lowerUrl.includes("/eng-adult/") ||
      lowerLeadType.includes("adult")
    ) {
      studentType = "adult";
    }

    if (studentType) {
      esputnikFields.push({
        id: 235249,
        value: studentType,
      });
      customFieldsIDs.push(235249);
    }

    // 7. Додаткове поле для відповідей на квіз (якщо налаштоване через ENV змінні)
    const esputnikQaFieldId = process.env.ESPUTNIK_QA_FIELD_ID;
    if (esputnikQaFieldId && qa) {
      const parsedId = parseInt(esputnikQaFieldId, 10);
      esputnikFields.push({
        id: parsedId,
        value: qa,
      });
      customFieldsIDs.push(parsedId);
    }

    // contacts API payload with mandatory dedupeOn and customFieldsIDs
    const esputnikPayload = {
      contacts: [
        {
          firstName: name,
          channels: [
            ...(email ? [{ type: "email", value: email }] : []),
            ...(phone && !isDummyPhone(phone)
              ? [{ type: "sms", value: phone.replace(/\D/g, "") }]
              : []),
          ],
          fields: esputnikFields,
        },
      ],
      dedupeOn: "email_or_sms",
      customFieldsIDs: customFieldsIDs,
    };

    console.log("Sending payload to eSputnik /contacts endpoint...");
    console.log("eSputnik Payload:", JSON.stringify(esputnikPayload, null, 2));

    const esputnikAuth = Buffer.from(`user:${esputnikApiKey}`).toString(
      "base64",
    );
    promises.push(
      fetch("https://esputnik.com/api/v1/contacts", {
        method: "POST",
        headers: {
          Authorization: `Basic ${esputnikAuth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(esputnikPayload),
      }).then(async (res) => {
        const text = await res.text();
        console.log("eSputnik Response Status:", res.status);
        console.log("eSputnik Response Body:", text);
        if (!res.ok) {
          throw new Error(`eSputnik Error: ${res.status} - ${text}`);
        }

        // Check if there are failed contacts due to phone validation errors
        let responseJson = null;
        try {
          responseJson = JSON.parse(text);
        } catch (e) {
          // ignore parsing error
        }

        if (responseJson && responseJson.failedContacts && email) {
          const failedList = Array.isArray(responseJson.failedContacts)
            ? responseJson.failedContacts
            : [responseJson.failedContacts];

          const hasPhoneValidationError = failedList.some(
            (fc) => fc.error && fc.error.toLowerCase().includes("phone number"),
          );

          if (hasPhoneValidationError) {
            console.warn(
              "eSputnik rejected contact due to phone validation error. Retrying with only Email channel...",
            );
            // Construct fallback payload (exclude sms channel)
            const fallbackPayload = {
              ...esputnikPayload,
              contacts: esputnikPayload.contacts.map((contact) => ({
                ...contact,
                channels: contact.channels.filter((ch) => ch.type !== "sms"),
              })),
            };

            console.log(
              "eSputnik Fallback Payload:",
              JSON.stringify(fallbackPayload, null, 2),
            );

            const retryRes = await fetch(
              "https://esputnik.com/api/v1/contacts",
              {
                method: "POST",
                headers: {
                  Authorization: `Basic ${esputnikAuth}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(fallbackPayload),
              },
            );

            const retryText = await retryRes.text();
            console.log("eSputnik Retry Response Status:", retryRes.status);
            console.log("eSputnik Retry Response Body:", retryText);

            if (!retryRes.ok) {
              throw new Error(
                `eSputnik Retry Error: ${retryRes.status} - ${retryText}`,
              );
            }

            return {
              service: "eSputnik",
              success: true,
              response: retryText,
              retried: true,
            };
          }
        }

        return { service: "eSputnik", success: true, response: text };
      }),
    );
  } else {
    console.warn("eSputnik skipped: ESPUTNIK_API_KEY is not configured.");
  }

  try {
    const results = await Promise.allSettled(promises);

    const n8nResult = results.find(
      (r) => r.status === "fulfilled" && r.value && r.value.service === "n8n",
    );

    const summary = results.map((r) => {
      if (r.status === "fulfilled") {
        return { status: "fulfilled", value: r.value };
      } else {
        return { status: "rejected", reason: r.reason?.message || r.reason };
      }
    });

    console.log("Submission execution summary:", summary);

    // Forward the n8n response (with redirectUri) back to the client if available
    let finalRedirectUri = "";
    if (n8nResult && n8nResult.value && n8nResult.value.data && n8nResult.value.data.redirectUri) {
      finalRedirectUri = String(n8nResult.value.data.redirectUri).trim();
    }

    // Guard against empty redirectUri or obsolete /uk/onboarding route (which renders a 404 on main site)
    if (
      !finalRedirectUri ||
      finalRedirectUri === "" ||
      finalRedirectUri.includes("justschool.me/uk/onboarding") ||
      finalRedirectUri === "/onboarding" ||
      finalRedirectUri === "/uk/onboarding"
    ) {
      finalRedirectUri = email
        ? `https://id.justschool.me/login?email=${encodeURIComponent(email)}`
        : "https://student.justschool.me/onboarding";
    }

    if (n8nResult && n8nResult.value.data) {
      return response.status(200).json({
        ...n8nResult.value.data,
        redirectUri: finalRedirectUri,
      });
    } else {
      return response.status(200).json({
        success: true,
        redirectUri: finalRedirectUri,
        summary,
      });
    }
  } catch (e) {
    console.error("Handler Error:", e);
    return response.status(500).json({ error: "Internal Server Error" });
  }
}
