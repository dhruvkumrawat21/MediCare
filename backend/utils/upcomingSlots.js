//Past dates are left out, so nobody can pick an old date while booking.
//Demo helper: when a doctor or service has no upcoming slots left, show the usual
//times on the next working days, so that visitors can always try a booking.
//Slots added by a doctor or an admin always come first and are never changed.
//Nothing is saved to the database. Set DEMO_SLOTS=off to turn this off.

const DAYS = 6;
const USUAL_TIMES = ["10:00 AM", "11:30 AM", "2:00 PM", "4:00 PM", "5:30 PM"];
const DAY_MS = 24 * 60 * 60 * 1000;
const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const toPlain = (schedule) =>
    schedule instanceof Map ? Object.fromEntries(schedule) : { ...(schedule || {}) };

export const todayInIndia = (now = Date.now()) =>
    new Date(now + INDIA_OFFSET_MS).toISOString().slice(0, 10);

export function withUpcomingSlots(schedule, now = Date.now()) {
    const all = toPlain(schedule);
    const today = todayInIndia(now);
    const slots = Object.fromEntries(Object.entries(all).filter(([date]) => date >= today));

    const hasSlots = Object.values(slots).some((times) => Array.isArray(times) && times.length);
    if (hasSlots || process.env.DEMO_SLOTS === "off") return slots;

    const filled = Object.keys(all)
        .filter((date) => Array.isArray(all[date]) && all[date].length)
        .sort();
    const last = filled.length ? all[filled.at(-1)] : [];
    const times = last.length >= 3 ? last : USUAL_TIMES;

    const start = Date.parse(`${today}T00:00:00Z`);
    for (let day = 1, added = 0; added < DAYS; day += 1) {
        const date = new Date(start + day * DAY_MS);
        if (date.getUTCDay() === 0) continue; //closed on Sunday
        slots[date.toISOString().slice(0, 10)] = [...times];
        added += 1;
    }
    return slots;
}
