import { NextResponse } from 'next/server';
import { getPhysicalPassCode } from '@/lib/listen-pass';

export const dynamic = 'force-dynamic';

/**
 * Short, easy-to-type Spanish listening link for physical & word-of-mouth sharing:
 * https://semi.colonhyphenbracket.pink/escuchar
 */
export async function GET(request: Request) {
  const passCode = await getPhysicalPassCode();
  const target = new URL('/listen', request.url);
  target.searchParams.set('pass', passCode);
  target.searchParams.set('lang', 'es');
  return NextResponse.redirect(target, 302);
}
