//small in-memory limiter. It is enough for one server; use Redis if there is more than one.
export function rateLimit({ perClient, windowMs, perDay }) {
    const clients = new Map();
    let day = { key: "", count: 0 };

    return function limit(req, res, next) {
        const now = Date.now();

        const today = new Date(now).toISOString().slice(0, 10);
        if (day.key !== today) day = { key: today, count: 0 };

        if (clients.size > 5000) {
            for (const [key, item] of clients) if (item.resetAt <= now) clients.delete(key);
        }

        const client = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim();
        let item = clients.get(client);
        if (!item || item.resetAt <= now) {
            item = { count: 0, resetAt: now + windowMs };
            clients.set(client, item);
        }

        if (item.count >= perClient || day.count >= perDay) {
            return res.status(429).json({
                success: false,
                message: "Too many messages right now. Please try again in a little while.",
            });
        }

        item.count += 1;
        day.count += 1;
        return next();
    };
}
