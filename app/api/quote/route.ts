import { NextResponse } from 'next/server';
import yahooFinance from 'yahoo-finance2'; // Default export might be the instance or class depending on env, but let's try to be robust.

// Fix: "Call `const yahooFinance = new YahooFinance()` first" error suggests the default export might be the class in this context or we need to suppress warnings.
// Actually, usually yahooFinance is an instance.
// But let's try to see if we can just use it directly.
// If it fails with "Call const yahooFinance...", it means we need to do exactly that.
// But "yahooFinance" imported here IS likely the modulue or the instance.
// Let's rely on the error message which says "Call ...".
// This happens when we try to use the *class* as an instance.
// So `yahooFinance` here is the Class (or module with .default as Class).
// But for now, let's try to just use `yahooFinance` as is, BUT...
// Wait, the error `Call const yahooFinance = new YahooFinance()` was from my test script `import yahooFinance from ...`.
// This means `yahooFinance` WAS the class/module.
// Let's try to instantiate it.

// WORKAROUND:
const YahooFinance = require('yahoo-finance2').default; // This is the class
const yf = new YahooFinance(); // We must instantiate it

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    console.log(`[API] Fetching quote for query: ${query}`);

    if (!query) {
        return NextResponse.json({ error: 'Query parameter "q" is required' }, { status: 400 });
    }

    try {
        // 1. Try to find a valid ticker from the input
        // Regex to find 6-digit code which is common in Korea (e.g., 005930)
        const codeMatch = query.match(/\b(\d{6})\b/);
        let symbol = query;

        if (codeMatch) {
            // Default to KOSPI (.KS) if not specified, but this is a naive assumption.
            // Better to search or let user specify.
            // Since this is a simple app, we will try appending .KS first, if that fails, maybe we just use the code.
            // Actually, yahoo finance search is better.
            symbol = `${codeMatch[1]}.KS`;
        }

        // 2. Fetch quote
        let quote;
        try {
            console.log(`[API] Trying symbol: ${symbol}`);
            quote = await yf.quote(symbol);
            console.log(`[API] Success with symbol: ${symbol}`);
        } catch (_) {
            // If direct quote failed, maybe it's KOSDAQ (.KQ)
            if (codeMatch) {
                try {
                    quote = await yf.quote(`${codeMatch[1]}.KQ`);
                } catch (_) {
                    // If that fails too, try search
                    const result = await yf.search(query);
                    if (result.quotes.length > 0) {
                        quote = await yf.quote(result.quotes[0].symbol);
                    }
                }
            } else {
                const result = await yf.search(query);
                if (result.quotes.length > 0) {
                    quote = await yf.quote(result.quotes[0].symbol);
                }
            }
        }

        if (!quote) {
            return NextResponse.json({ error: 'Stock not found' }, { status: 404 });
        }

        return NextResponse.json({
            symbol: quote.symbol,
            regularMarketPrice: quote.regularMarketPrice,
            currency: quote.currency,
            regularMarketChangePercent: quote.regularMarketChangePercent,
        });
    } catch (error: any) {
        console.error('Error fetching quote:', error.message || error);
        return NextResponse.json({ error: 'Failed to fetch data', details: error.message }, { status: 500 });
    }
}
