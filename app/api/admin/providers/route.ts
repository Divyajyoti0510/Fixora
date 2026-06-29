import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || !session.user || !(session.user as any).is_admin) {
    return null
  }
  return session
}

export async function GET(req: NextRequest) {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const [providers] = await pool.query(
      `SELECT p.id, p.service_category, p.bio, p.experience_years, p.verified, p.rating_avg, p.location_city,
              u.id as user_id, u.name, u.email, u.phone, p.created_at
       FROM providers p
       JOIN users u ON p.user_id = u.id
       ORDER BY p.verified ASC, p.created_at DESC`
    )

    return NextResponse.json({ providers })
  } catch (error) {
    console.error('Admin fetch providers error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const { provider_id, verified } = await req.json()

    if (!provider_id || typeof verified !== 'boolean') {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    await pool.query('UPDATE providers SET verified = ? WHERE id = ?', [verified, provider_id])

    return NextResponse.json({ message: 'Provider updated' })
  } catch (error) {
    console.error('Admin update provider error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}