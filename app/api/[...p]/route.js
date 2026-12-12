import {dispatch} from '@/lib/api'
export const dynamic='force-dynamic'
export const runtime='nodejs'
const h=async(req,{params})=>dispatch(req,(await params).p)
export{h as GET,h as POST,h as PUT,h as DELETE}
