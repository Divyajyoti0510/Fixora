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
    const userRole = (session.user as any).role

    if (userRole !== 'provider') {
      return NextResponse.json({ error: 'Only providers can create a profile' }, { status: 403 })
    }

    const { service_category, bio, experience_years, location_city } = await req.json()

    if (!service_category) {
      return NextResponse.json({ error: 'Service category is required' }, { status: 400 })
    }

    const [existing] = await pool.query(
      'SELECT id FROM providers WHERE user_id = ?',
      [userId]
    ) as any

    if (existing.length > 0) {
      return NextResponse.json({ error: 'Provider profile already exists' }, { status: 409 })
    }

    const [result] = await pool.query(
  'INSERT INTO providers (user_id, service_category, bio, experience_years, location_city) VALUES (?, ?, ?, ?, ?)',
  [userId, service_category, bio || null, experience_years || 0, location_city || null]
) as any

    return NextResponse.json({ message: 'Provider profile created', providerId: result.insertId }, { status: 201 })
  } catch (error) {
    console.error('Provider profile error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}



export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id

    const [rows] = await pool.query(
      'SELECT * FROM providers WHERE user_id = ?',
      [userId]
    ) as any

    if (rows.length === 0) {
      return NextResponse.json({ profile: null })
    }

    return NextResponse.json({ profile: rows[0] })
  } catch (error) {
    console.error('Fetch profile error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}