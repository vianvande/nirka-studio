export default async (request, context) => {
    const url = new URL(request.url);
    const orderId = url.searchParams.get("id");
    const guestName = url.searchParams.get("to");

    // Fetch the original response
    const response = await context.next();
    
    // Only process if it's HTML and has an ID
    const contentType = response.headers.get("content-type") || "";
    if (!orderId || !contentType.includes("text/html")) {
        return response;
    }

    // Fetch data from Supabase REST API
    const SUPABASE_URL = 'https://wbszcorktzlvjvafniat.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_I7RMXV2gCoPVqg6HXDNDHA_ow1CdoU3';
    
    let pria = "";
    let wanita = "";

    try {
        const sbRes = await fetch(`${SUPABASE_URL}/rest/v1/pesanan?id=eq.${orderId}&select=pria,wanita`, {
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`
            }
        });
        
        if (sbRes.ok) {
            const dataArr = await sbRes.json();
            if (dataArr && dataArr.length > 0) {
                pria = dataArr[0].pria || "";
                wanita = dataArr[0].wanita || "";
            }
        }
    } catch (e) {
        console.error("Error fetching from supabase:", e);
    }

    if (!pria || !wanita) {
        return response;
    }

    // Get First Name Helper (same logic as front-end)
    const getFirstName = (name) => {
        if (!name) return '';
        const parts = name.trim().split(' ');
        return parts.length > 0 ? parts[0] : name;
    };

    const title = `The Wedding of ${getFirstName(pria)} & ${getFirstName(wanita)}`;
    let desc = `Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.`;
    if (guestName) {
        desc = `Kepada Yth: ${guestName}. ${desc}`;
    }

    // Read the HTML content as text
    let text = await response.text();

    // Replace the specific title
    text = text.replace(/<title>.*?<\/title>/i, `<title>${title}</title>`);
    
    // Inject or replace og:title
    if (/<meta\s+property="og:title"/i.test(text)) {
        text = text.replace(/<meta\s+property="og:title"\s+content=".*?"\s*\/?>/i, `<meta property="og:title" content="${title}">`);
    } else {
        text = text.replace('</head>', `    <meta property="og:title" content="${title}">\n</head>`);
    }

    // Inject or replace og:description
    if (/<meta\s+property="og:description"/i.test(text)) {
        text = text.replace(/<meta\s+property="og:description"\s+content=".*?"\s*\/?>/i, `<meta property="og:description" content="${desc}">`);
    } else {
        text = text.replace('</head>', `    <meta property="og:description" content="${desc}">\n</head>`);
    }

    // Ensure we don't return compressed text with wrong encoding headers if we modified it
    const newHeaders = new Headers(response.headers);
    newHeaders.delete('content-length');
    // It's safer to just set content-type to html since edge functions handle the rest
    newHeaders.set('content-type', 'text/html; charset=utf-8');

    return new Response(text, {
        status: response.status,
        headers: newHeaders,
    });
};
