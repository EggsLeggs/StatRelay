import { handleC15tRequest } from '@/lib/c15t'

function handler(req: Request) {
  return handleC15tRequest(req)
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE }
