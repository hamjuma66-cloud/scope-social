const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };

type Source = {
  id: string;
  source_name: string;
  feed_url: string;
  allowed_host: string;
  auto_publish: boolean;
  max_items: number;
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[/g, "").replace(/\]\]>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function plainText(value: string): string {
  return decodeXml(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function tag(xml: string, name: string): string {
  const match = xml.match(new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i"));
  return match ? plainText(match[1]) : "";
}

function itemLink(xml: string): string {
  const textLink = tag(xml, "link");
  if (textLink) return textLink;
  const atom = xml.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?\s*>/i);
  return atom ? decodeXml(atom[1]) : "";
}

function deadlineDate(text: string): string | null {
  const afdb = text.match(/(?:closing date|deadline)\s*:?\s*(\d{1,2})[-\s]([A-Za-z]{3,9})[-\s,]+(\d{4})/i);
  if (afdb) {
    const parsed = new Date(`${afdb[1]} ${afdb[2]} ${afdb[3]} 23:59:59 UTC`);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  const numeric = text.match(/(?:deadline|closing date)\s*:?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
  if (numeric) {
    const month = Number(numeric[1]), day = Number(numeric[2]), year = Number(numeric[3]);
    const localGuess = Date.UTC(year, month - 1, day, 23, 59, 59);
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date(localGuess));
    const part = (key: string) => Number(parts.find((p) => p.type === key)?.value || 0);
    const localAsUtc = Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"), part("second"));
    const offset = localAsUtc - localGuess;
    const parsed = new Date(localGuess - offset);
    return parsed.getUTCFullYear() >= year ? parsed.toISOString() : null;
  }
  const named = text.match(/(?:deadline|closing date)\s*:?\s*([A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})/i);
  if (!named) return null;
  const parsed = new Date(named[1] + " 23:59:59 UTC");
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}
const CITY_COUNTRY: Record<string, string> = {
  "NAIROBI": "Kenya", "GENEVA": "Switzerland", "BANGUI": "Central African Republic",
  "ABIDJAN": "Côte d'Ivoire",
  "NEW YORK": "United States", "WASHINGTON": "United States", "BANGKOK": "Thailand",
  "BEIJING": "China", "ADDIS ABABA": "Ethiopia", "KAMPALA": "Uganda",
  "DAR ES SALAAM": "Tanzania", "LUSAKA": "Zambia", "ACCRA": "Ghana",
  "CAIRO": "Egypt", "LONDON": "United Kingdom", "ROME": "Italy",
  "PARIS": "France", "VIENNA": "Austria", "BRUSSELS": "Belgium",
  "MANILA": "Philippines", "BEIRUT": "Lebanon", "AMMAN": "Jordan",
  "JUBA": "South Sudan", "MOGADISHU": "Somalia", "KHARTOUM": "Sudan",
  "DAKAR": "Senegal", "KIGALI": "Rwanda", "PRETORIA": "South Africa",
  "ABUJA": "Nigeria", "TUNIS": "Tunisia", "RABAT": "Morocco",
  "MEXICO CITY": "Mexico", "SUVA": "Fiji", "PORT MORESBY": "Papua New Guinea",
  "MONTEVIDEO": "Uruguay", "SANTIAGO": "Chile", "LIMA": "Peru",
  "BOGOTA": "Colombia", "PANAMA CITY": "Panama",

  "FO SYRIA":"Syria","MONTREAL":"Canada","GOMA":"Democratic Republic of the Congo","ENTEBBE":"Uganda",
  "MADRID":"Spain","ISLAMABAD":"Pakistan","PORT-AU-PRINCE":"Haiti","PRISTINA":"Kosovo",
  "BRINDISI":"Italy","SAN SALVADOR":"El Salvador","BANJUL":"The Gambia","CARACAS":"Venezuela",
  "KYIV":"Ukraine","BAGHDAD":"Iraq","ALGIERS":"Algeria","TEGUCIGALPA":"Honduras",
  "BAMAKO":"Mali","KABUL":"Afghanistan","TASHKENT":"Uzbekistan","SARAJEVO":"Bosnia and Herzegovina",
  "BELGRADE":"Serbia","BISHKEK":"Kyrgyzstan","DUSHANBE":"Tajikistan","ASHGABAT":"Turkmenistan",
  "YEREVAN":"Armenia","TBILISI":"Georgia","SKOPJE":"North Macedonia","CHISINAU":"Moldova",
  "BUCHAREST":"Romania","SOFIA":"Bulgaria","WARSAW":"Poland","COPENHAGEN":"Denmark",
  "STOCKHOLM":"Sweden","OSLO":"Norway","HELSINKI":"Finland","ATHENS":"Greece",
  "LISBON":"Portugal","DAMASCUS":"Syria","PORT LOUIS":"Mauritius","LUANDA":"Angola","PORTO-NOVO":"Benin","GABORONE":"Botswana","OUAGADOUGOU":"Burkina Faso","GITEGA":"Burundi","PRAIA":"Cabo Verde","YAOUNDE":"Cameroon","YAOUNDÉ":"Cameroon","N'DJAMENA":"Chad","MORONI":"Comoros","BRAZZAVILLE":"Republic of the Congo","KINSHASA":"Democratic Republic of the Congo","YAMOUSSOUKRO":"Côte d'Ivoire","DJIBOUTI":"Djibouti","MALABO":"Equatorial Guinea","ASMARA":"Eritrea","MBABANE":"Eswatini","LIBREVILLE":"Gabon","CONAKRY":"Guinea","BISSAU":"Guinea-Bissau","MASERU":"Lesotho","MONROVIA":"Liberia","TRIPOLI":"Libya","ANTANANARIVO":"Madagascar","LILONGWE":"Malawi","NOUAKCHOTT":"Mauritania","MAPUTO":"Mozambique","WINDHOEK":"Namibia","NIAMEY":"Niger","SAO TOME":"Sao Tome and Principe","SÃO TOMÉ":"São Tomé and Príncipe","FREETOWN":"Sierra Leone","HARARE":"Zimbabwe"
};

function countryFromDescription(text: string): { country: string | null; location: string | null } {
  const match = text.match(/(?:duty station|location|based in|place of assignment)\s*:?\s*(.*?)(?:\s+(?:staffing exercise|date posted|posted date|deadline|closing date)\s*:|$)/i);
  const station = (match?.[1] || "").trim();
  const upper = text.toUpperCase();
  if (/home[- ]based|remote|multiple locations|various locations|worldwide/i.test(station)) {
    return { country: "International", location: station || "Remote" };
  }
  for (const [city, country] of Object.entries(CITY_COUNTRY)) {
    if (upper.includes(city)) return { country, location: station || city };
  }
  const countries = [
    "Algeria","Angola","Benin","Botswana","Burkina Faso","Burundi","Cabo Verde","Cape Verde","Cameroon",
    "Central African Republic","Chad","Comoros","Democratic Republic of the Congo","Republic of the Congo",
    "Côte d'Ivoire","Ivory Coast","Djibouti","Egypt","Equatorial Guinea","Eritrea","Eswatini","Ethiopia",
    "Gabon","The Gambia","Gambia","Ghana","Guinea","Guinea-Bissau","Kenya","Lesotho","Liberia","Libya",
    "Madagascar","Malawi","Mali","Mauritania","Mauritius","Morocco","Mozambique","Namibia","Niger",
    "Nigeria","Rwanda","Sao Tome and Principe","São Tomé and Príncipe","Senegal","Seychelles",
    "Sierra Leone","Somalia","South Africa","South Sudan","Sudan","Tanzania","Togo","Tunisia","Uganda",
    "Zambia","Zimbabwe","Switzerland","United States","United Kingdom","Thailand","China","France",
    "Italy","Belgium","Austria","Philippines","Lebanon","Jordan","Mexico","Fiji","Chile","Peru",
    "Colombia","Panama","Liberia","Central African Republic"
  ];
  const found = countries.find((country) => upper.includes(country.toUpperCase()));
  return { country: found || null, location: station || null };
}

function categoryFromText(text: string): string {
  if (/\bscholarships?\b|\bbursar(?:y|ies)\b/i.test(text)) return "Scholarship";
  if (/\bfellowships?\b/i.test(text)) return "Fellowship";
  if (/\bgrants?\b|\bfunding\s+opportunit/i.test(text)) return "Grant";
  if (/\bpeer[- ]?(?:to[- ]?)?(?:educat(?:or|ion)|learning|support)\b|\bpeer educators?\b/i.test(text)) return "Peer Education";
  if (/\bmental health\b|\bpsychosocial\b|\bemotional wellbeing\b|\bwell[- ]being support\b/i.test(text)) return "Mental Health";
  if (/\bmentor(?:ship|ing)?\b|\bcareer coach(?:ing)?\b|\bacademic coach(?:ing)?\b/i.test(text)) return "Mentorship";
  if (/\bcommunity health\b|\bhealth promoter\b|\bhealth educator\b|\bpublic health outreach\b|\bhealth awareness\b/i.test(text)) return "Community Health";
  if (/\bcommunity service\b|\bcommunity engagement\b|\bcommunity work\b|\bcommunity development\b|\bcommunity volunteer\b/i.test(text)) return "Community Service";
  if (/\badvocacy\b|\boutreach campaign\b|\bawareness campaign\b|\bcivic action\b/i.test(text)) return "Advocacy & Outreach";
  if (/\byouth (?:programme|program|development|leadership)\b|\byoung people programme\b/i.test(text)) return "Youth Programmes";
  if (/\benvironment(?:al)?\b|\bclimate action\b|\bconservation\b|\btree planting\b/i.test(text)) return "Environment & Climate";
  if (/\bleadership\b|\bcivic engagement\b|\bcommunity organising\b|\bcommunity organizing\b/i.test(text)) return "Leadership & Civic Engagement";
  if (/\binternships?\b|\binterns?\b/i.test(text)) return "Internship";
  if (/\bresearch\b|\bpostdoctoral\b/i.test(text)) return "Research";
  if (/\bvolunteers?\b|\bvolunteering\b/i.test(text)) return "Volunteering";
  if (/\btraining\b|\bshort course\b|\bcapacity building\b/i.test(text)) return "Training";
  if (/\bconsultant\b|\bconsultancy\b/i.test(text)) return "Consultancy";
  return "Job";
}
function organizationFromText(text: string, sourceName: string): string {
  if (/united nations/i.test(sourceName)) {
    const match = text.match(/department\/office\s*:?\s*(.*?)(?:\s+(?:duty station|staffing exercise|posted date|date posted|deadline)\s*:|$)/i);
    return match?.[1]?.trim() || "United Nations";
  }
  return sourceName;
}
async function rest(path: string, init: RequestInit = {}) {
  const response = await fetch(SUPABASE_URL + "/rest/v1/" + path, {
    ...init,
    headers: {
      apikey: SERVICE_ROLE_KEY,
      authorization: "Bearer " + SERVICE_ROLE_KEY,
      "content-type": "application/json",
      ...(init.headers || {})
    }
  });
  const body = await response.text();
  if (!response.ok) throw new Error("Supabase REST " + response.status + ": " + body.slice(0, 500));
  return body ? JSON.parse(body) : null;
}

function parseAfdbVacancyHtml(html: string): string[] {
  const rows = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) => m[1]);
  const output: string[] = [];
  for (const row of rows) {
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1]);
    if (cells.length < 5) continue;
    const title = plainText(cells[0]);
    const anchor = cells[0].match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/i);
    if (!title || !anchor) continue;
    let link: URL;
    try { link = new URL(decodeXml(anchor[1]), "https://www.afdb.org"); } catch { continue; }
    if (link.protocol !== "https:" || link.hostname !== "www.afdb.org" ||
        !/^\/en\/vacancy\//.test(link.pathname)) continue;
    const location = plainText(cells[2]);
    const posted = plainText(cells[3]);
    const closing = plainText(cells[4]);
    const details = "Location: " + location + "\nPublication date: " + posted +
      "\nClosing date: " + closing + "\nOfficial African Development Bank vacancy listing.";
    output.push("<item><title><![CDATA[" + title + "]]></title><link>" + link.toString() +
      "</link><guid>" + link.toString() + "</guid><description><![CDATA[" + details +
      "]]></description><pubDate>" + posted + "</pubDate></item>");
  }
  return output;
}

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function createRun(sourceId: string) {
  const rows = await rest("scope_autopost_runs", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ source_id: sourceId, status: "running" })
  });
  return rows?.[0]?.id || null;
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return json({ error: "POST required" }, 405);
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) return json({ error: "Server configuration is incomplete" }, 500);

  try {
    const supplied = request.headers.get("x-scope-autopost-token") || "";
    const stored = await rest("rpc/scope_autopost_get_secret_hash", { method: "POST", body: "{}" });
    const suppliedHash = await sha256(supplied);
    if (!supplied || !constantTimeEqual(suppliedHash, String(stored || ""))) {
      return json({ error: "Unauthorized" }, 401);
    }

    const triggerBody = await request.json().catch(() => ({}));
    const manualRun = triggerBody?.trigger === "founder-manual-run";
    const settingsRows = await rest("scope_autopost_settings?select=enabled,interval_hours&id=eq.true");
    const settings = settingsRows?.[0];
    if (!settings?.enabled && !manualRun) return json({ ok: true, disabled: true, message: "Autopost is paused" });

    const sources: Source[] = await rest(
      "scope_autopost_sources?select=id,source_name,feed_url,allowed_host,auto_publish,max_items&is_active=eq.true"
    );
    const summary = {
      sources: sources.length, fetched: 0, parsed: 0, queued: 0, published: 0,
      skipped: 0, errors: [] as string[]
    };

    for (const source of sources) {
      let runId: string | null = null;
      try {
        runId = await createRun(source.id);
        const feedUrl = new URL(source.feed_url);
        if (feedUrl.protocol !== "https:" || feedUrl.hostname !== source.allowed_host) {
          throw new Error("Feed URL does not match its approved HTTPS host");
        }
        const requestHeaders = {
          accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html, */*",
          "user-agent": "Mozilla/5.0 (compatible; SCOPEOpportunityBot/1.0; +https://scope-social.hamjuma66.workers.dev)",
          "cache-control": "no-cache"
        };
        let response = await fetch(feedUrl, {
          headers: requestHeaders,
          signal: AbortSignal.timeout(25000)
        });
        let entries: string[] = [];
        if (!response.ok && feedUrl.hostname === "www.afdb.org") {
          const listingUrl = new URL("https://www.afdb.org/en/vacancies");
          if (listingUrl.protocol !== "https:" || listingUrl.hostname !== source.allowed_host) {
            throw new Error("AfDB fallback listing does not match its approved host");
          }
          response = await fetch(listingUrl, {
            headers: { ...requestHeaders, accept: "text/html,application/xhtml+xml,*/*" },
            signal: AbortSignal.timeout(25000)
          });
          if (!response.ok) throw new Error("AfDB RSS returned HTTP 403 and official vacancies listing returned HTTP " + response.status);
          const html = await response.text();
          entries = parseAfdbVacancyHtml(html);
          if (!entries.length) throw new Error("AfDB listing loaded but no official vacancy rows with valid detail links were found");
        } else {
          if (!response.ok) throw new Error("Source returned HTTP " + response.status);
          const xml = await response.text();
          if (feedUrl.hostname === "www.afdb.org" && /<table[\\s>]/i.test(xml)) {
            entries = parseAfdbVacancyHtml(xml);
            if (!entries.length) throw new Error("AfDB official listing contained no vacancy rows with valid detail links");
          } else {
            const items = [...xml.matchAll(/<item\\b[\\s\\S]*?<\\/item>/gi)].map((m) => m[0]);
            entries = items.length ? items : [...xml.matchAll(/<entry\\b[\\s\\S]*?<\\/entry>/gi)].map((m) => m[0]);
          }
        }
        summary.fetched += entries.length;
        let parsedCount = 0, queuedCount = 0, publishedCount = 0, skippedCount = 0;

        for (const entry of entries.slice(0, source.max_items || 40)) {
          const title = tag(entry, "title");
          const link = itemLink(entry);
          const guid = tag(entry, "guid") || tag(entry, "id") || link;
          const details = tag(entry, "description") || tag(entry, "summary") || tag(entry, "content");
          const publishedText = tag(entry, "pubDate") || tag(entry, "published") || tag(entry, "updated");
          const publishedDate = publishedText && !Number.isNaN(Date.parse(publishedText))
            ? new Date(publishedText).toISOString() : null;
          if (!title || !link || !guid || !details) { skippedCount++; continue; }

          let application: URL;
          try { application = new URL(link); } catch { skippedCount++; continue; }
          const officialApplication = application.protocol === "https:" &&
            (application.hostname === source.allowed_host || application.hostname.endsWith("." + source.allowed_host) ||
             (source.source_name === "UNDP Africa Careers" && application.hostname === "estm.fa.em2.oraclecloud.com" && application.pathname.includes("/requisitions/job/")));
          const deadline = deadlineDate(details);
          const location = countryFromDescription(title + " " + details);
          const category = categoryFromText(title + " " + details);
          const organization = organizationFromText(details, source.source_name);
          const sourcePrefix = /united nations careers/i.test(source.source_name)
            ? "un-careers"
            : source.source_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          const externalReference = sourcePrefix + ":" + guid;
          const expired = deadline ? Date.parse(deadline) < Date.now() : false;
          parsedCount++;

          const discoveryPayload = {
            source_id: source.id,
            external_reference: externalReference,
            title: title.slice(0, 500),
            organization: organization.slice(0, 300),
            category,
            country: location.country,
            location: location.location,
            application_url: link,
            source_url: source.feed_url,
            source_name: source.source_name,
            description: details.slice(0, 12000),
            deadline,
            published_at: publishedDate,
            status: expired ? "expired" : "pending",
            updated_at: new Date().toISOString()
          };

          const inserted = await rest("scope_autopost_discoveries?on_conflict=external_reference", {
            method: "POST",
            headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
            body: JSON.stringify(discoveryPayload)
          });
          let discovery = inserted?.[0];
          if (!discovery) {
            const existing = await rest(
              "scope_autopost_discoveries?select=id,status&external_reference=eq." +
              encodeURIComponent(externalReference)
            );
            discovery = existing?.[0];
          }
          if (!discovery) { skippedCount++; continue; }
          if (discovery.status === "published") {
            const existingOpp = await rest(
              "opportunities?select=id&external_reference=eq." + encodeURIComponent(externalReference)
            );
            const existingOppId = existingOpp?.[0]?.id;
            const refreshedDescription = (details + "\n\nSource: " + source.source_name + "\nOriginal listing: " + link).slice(0, 12000);
            if (existingOppId) {
              publishedCount++;
              await rest("opportunities?id=eq." + existingOppId, {
                method: "PATCH", headers: { Prefer: "return=minimal" },
                body: JSON.stringify({
                  title: title.slice(0, 500), organization: organization.slice(0, 300),
                  description: refreshedDescription, category, country: location.country,
                  application_url: link, deadline, is_verified: true,
                  source_name: source.source_name, source_url: source.feed_url,
                  opportunity_type: category, published_at: publishedDate
                })
              });
            }
            await rest("scope_autopost_discoveries?id=eq." + discovery.id, {
              method: "PATCH", headers: { Prefer: "return=minimal" },
              body: JSON.stringify({
                title: title.slice(0, 500), organization: organization.slice(0, 300),
                category, country: location.country, location: location.location,
                application_url: link, source_url: source.feed_url, source_name: source.source_name,
                description: details.slice(0, 12000), deadline, published_at: publishedDate,
                updated_at: new Date().toISOString()
              })
            });
            continue;
          }
          if (discovery.status === "rejected" || discovery.status === "expired") { skippedCount++; continue; }
          if (!inserted?.[0] && discovery.status === "pending") {
            await rest("scope_autopost_discoveries?id=eq." + discovery.id, {
              method: "PATCH",
              headers: { Prefer: "return=minimal" },
              body: JSON.stringify({
                title: title.slice(0, 500), organization: organization.slice(0, 300),
                category, country: location.country, location: location.location,
                application_url: link, source_url: source.feed_url, source_name: source.source_name,
                description: details.slice(0, 12000), deadline, published_at: publishedDate,
                updated_at: new Date().toISOString()
              })
            });
          }
          if (expired) {
            if (discovery.status === "pending") {
              await rest("scope_autopost_discoveries?id=eq." + discovery.id, {
                method: "PATCH", headers: { Prefer: "return=minimal" },
                body: JSON.stringify({ status: "expired", updated_at: new Date().toISOString() })
              });
            }
            skippedCount++;
            continue;
          }

          const highConfidence = Boolean(
            title && organization && location.country && deadline &&
            Date.parse(deadline) > Date.now() && officialApplication
          );

          if (source.auto_publish && highConfidence && discovery.status === "pending") {
            const opportunity = {
              title: title.slice(0, 500),
              organization: organization.slice(0, 300),
              description: (details + "\n\nSource: " + source.source_name + "\nOriginal listing: " + link).slice(0, 12000),
              category,
              country: location.country,
              application_url: link,
              deadline,
              is_verified: true,
              created_by: null,
              user_id: null,
              source_name: source.source_name,
              source_url: source.feed_url,
              external_reference: externalReference,
              opportunity_type: category,
              is_paid: /\b(paid|salary|stipend|remunerat|allowance)\b/i.test(title + " " + details),
              published_at: publishedDate
            };
            const posted = await rest("opportunities?on_conflict=external_reference", {
              method: "POST",
              headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
              body: JSON.stringify(opportunity)
            });
            let opportunityId = posted?.[0]?.id;
            if (!opportunityId) {
              const existingOpp = await rest(
                "opportunities?select=id&external_reference=eq." + encodeURIComponent(externalReference)
              );
              opportunityId = existingOpp?.[0]?.id;
            }
            if (opportunityId) {
              await rest("scope_autopost_discoveries?id=eq." + discovery.id, {
                method: "PATCH", headers: { Prefer: "return=minimal" },
                body: JSON.stringify({
                  status: "published",
                  published_opportunity_id: opportunityId,
                  updated_at: new Date().toISOString()
                })
              });
              publishedCount++;
            } else {
              skippedCount++;
            }
          } else {
            queuedCount++;
          }
        }

        await rest("scope_autopost_sources?id=eq." + source.id, {
          method: "PATCH", headers: { Prefer: "return=minimal" },
          body: JSON.stringify({
            last_checked_at: new Date().toISOString(),
            last_error: null,
            updated_at: new Date().toISOString()
          })
        });
        if (runId) {
          await rest("scope_autopost_runs?id=eq." + runId, {
            method: "PATCH", headers: { Prefer: "return=minimal" },
            body: JSON.stringify({
              status: skippedCount ? "partial" : "success",
              fetched_count: entries.length,
              parsed_count: parsedCount,
              queued_count: queuedCount,
              published_count: publishedCount,
              skipped_count: skippedCount,
              completed_at: new Date().toISOString()
            })
          });
        }
        summary.parsed += parsedCount;
        summary.queued += queuedCount;
        summary.published += publishedCount;
        summary.skipped += skippedCount;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown source error";
        summary.errors.push(source.source_name + ": " + message);
        await rest("scope_autopost_sources?id=eq." + source.id, {
          method: "PATCH", headers: { Prefer: "return=minimal" },
          body: JSON.stringify({
            last_checked_at: new Date().toISOString(),
            last_error: message.slice(0, 1000),
            updated_at: new Date().toISOString()
          })
        }).catch(() => null);
        if (runId) {
          await rest("scope_autopost_runs?id=eq." + runId, {
            method: "PATCH", headers: { Prefer: "return=minimal" },
            body: JSON.stringify({
              status: "failed", error_message: message.slice(0, 1000),
              completed_at: new Date().toISOString()
            })
          }).catch(() => null);
        }
      }
    }

    const expiryCheckAt = new Date().toISOString();
    const expiryThreshold = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();
    const expiredOpportunities = await rest(
      "opportunities?deadline=lt." + encodeURIComponent(expiryThreshold) + "&is_expired=eq.false",
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ is_expired: true, expired_at: expiryCheckAt })
      }
    );
    summary.expired = expiredOpportunities?.length || 0;
    await rest(
      "scope_autopost_discoveries?status=eq.published&deadline=lt." + encodeURIComponent(expiryThreshold),
      {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ status: "expired", updated_at: expiryCheckAt })
      }
    );
    await rest(
      "scope_autopost_discoveries?status=eq.pending&deadline=lt." + encodeURIComponent(expiryCheckAt),
      {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ status: "expired", updated_at: expiryCheckAt })
      }
    );

    await rest("scope_autopost_settings?id=eq.true", {
      method: "PATCH", headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ last_run_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    });
    return json({ ok: true, ...summary });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown autopost error";
    return json({ ok: false, error: message.slice(0, 1000) }, 500);
  }
});
