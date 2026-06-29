import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { booking_id } = await req.json()

    if (!booking_id) {
      return NextResponse.json({ error: 'booking_id is required' }, { status: 400 })
    }

    await pool.query(
      `INSERT INTO message_reads (booking_id, user_id, last_read_at)
       VALUES (?, ?, NOW())
       ON DUPLICATE KEY UPDATE last_read_at = NOW()`,
      [booking_id, userId]
    )

    return NextResponse.json({ message: 'Marked as read' })
  } catch (error) {
    console.error('Mark read error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}