import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'
import cloudinary from '@/lib/cloudinary'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id

    // Find this user's provider profile
    const [providerRows] = await pool.query(
      'SELECT id FROM providers WHERE user_id = ?',
      [userId]
    ) as any

    if (providerRows.length === 0) {
      return NextResponse.json({ error: 'Provider profile not found' }, { status: 404 })
    }

    const providerId = providerRows[0].id

    const formData = await req.formData()
    const file = formData.get('photo') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No photo provided' }, { status: 400 })
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'File must be an image' }, { status: 400 })
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image must be under 5MB' }, { status: 400 })
    }

    // Convert the file into a base64 string Cloudinary can accept
    const buffer = Buffer.from(await file.arrayBuffer())
    const base64 = `data:${file.type};base64,${buffer.toString('base64')}`

    const uploadResult = await cloudinary.uploader.upload(base64, {
      folder: 'fixora/provider-photos',
      transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
    })

    await pool.query(
      'UPDATE providers SET profile_photo_url = ? WHERE id = ?',
      [uploadResult.secure_url, providerId]
    )

    return NextResponse.json({ url: uploadResult.secure_url })
  } catch (error) {
    console.error('Photo upload error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}