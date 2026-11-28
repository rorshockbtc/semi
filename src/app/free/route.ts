import { NextResponse } from 'next/server';
import { getPhysicalPassCode } from '@/lib/listen-pass';

export const dynamic = 'force-dynamic';

/**
 * Short, easy-to-type universal listening link:
 * https://semi.colonhyphenbracket.pink/free
 */
export async function GET(request: Request) {
  const passCode = await getPhysicalPassCode();
  const target = new URL('/listen', request.url);
  target.searchParams.set('pass', passCode);
  return NextResponse.redirect(target, 302);
}
