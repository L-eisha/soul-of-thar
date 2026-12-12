import {dispatch} from '@/lib/api'
export const dynamic='force-dynamic'
export const runtime='nodejs'
const h=(req,{params})=>dispatch(req,params.p)
export{h as GET,h as POST,h as PUT,h as DELETE}
