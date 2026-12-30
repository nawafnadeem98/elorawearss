import { verifySession } from '@/lib/auth';

export async function requireAdmin(request) {
  const token=request.cookies.get('elora_session')?.value;
  const session=token?await verifySession(token):null;
  if(!session || !['SUPER_ADMIN','ADMIN','STORE_MANAGER'].includes(session.role))return null;
  return session;
}
