import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

async function isAdmin() {
  const session = await auth();
  if (!session?.user?.id) return false;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });
  return user?.role === 'ADMIN';
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await req.json();
    
    if (!data.rules && !data.skills) {
      return NextResponse.json({ error: 'Invalid import format' }, { status: 400 });
    }
    
    const writeDir = (dir: 'rules' | 'skills', items: any[]) => {
      const fullPath = path.resolve(process.cwd(), '.agents', dir);
      if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
      
      items.forEach(item => {
        if (typeof item?.filename === 'string' && typeof item?.content === 'string') {
          const baseName = path.basename(item.filename.trim());
          if (!baseName || !baseName.endsWith('.md') || baseName !== item.filename) return;
          const targetPath = path.resolve(fullPath, baseName);
          if (!targetPath.startsWith(fullPath + path.sep)) return;
          fs.writeFileSync(targetPath, item.content, 'utf8');
        }
      });
    };

    if (data.rules && Array.isArray(data.rules)) writeDir('rules', data.rules);
    if (data.skills && Array.isArray(data.skills)) writeDir('skills', data.skills);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
