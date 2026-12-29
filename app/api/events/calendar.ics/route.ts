import { NextResponse } from "next/server";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { buildIcsCalendarString, type EventScheduleInput } from "@/lib/event-scheduling";

export async function GET() {
  try {
    const snap = await getDocs(collection(db, "events"));
    const events: EventScheduleInput[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<EventScheduleInput, "id">),
    }));

    const icsBody = buildIcsCalendarString(events, {
      prodId: "-//GDG on Campus AJCE//Events Calendar//EN",
      calendarName: "GDG on Campus AJCE Events",
    });

    return new NextResponse(icsBody, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="gdg_ajce_events.ics"',
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
