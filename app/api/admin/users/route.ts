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

    const [users] = await pool.query(
      `SELECT id, name, email, role, phone, is_admin, created_at FROM users ORDER BY created_at DESC`
    )

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Admin fetch users error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('id')

    if (!userId) {
      return NextResponse.json({ error: 'User id is required' }, { status: 400 })
    }

    // Prevent admin from deleting themselves by accident
    if (String(userId) === String((session.user as any).id)) {
      return NextResponse.json({ error: 'You cannot delete your own account' }, { status: 400 })
    }

    await pool.query('DELETE FROM users WHERE id = ?', [userId])

    return NextResponse.json({ message: 'User deleted' })
  } catch (error) {
    console.error('Admin delete user error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}