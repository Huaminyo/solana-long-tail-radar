
import { NextResponse } from "next/server";
import { getRadar } from "@/lib/coingecko";
export async function GET() {
  try { return NextResponse.json(await getRadar()); }
  catch (e) { return NextResponse.json({ error: String(e) }, { status: 502 }); }
}
