import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ message: 'Use client-side storage' })
}

export async function POST() {
  return NextResponse.json({ message: 'Use client-side storage' })
}
