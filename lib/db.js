const SCHEMA=`
CREATE TABLE IF NOT EXISTS room_types(id text PRIMARY KEY,name text NOT NULL,description text,rate int NOT NULL,units int NOT NULL,max_guests int NOT NULL DEFAULT 2,active boolean NOT NULL DEFAULT true);
CREATE TABLE IF NOT EXISTS inventory(room_type text NOT NULL,night date NOT NULL,booked int NOT NULL DEFAULT 0,closed boolean NOT NULL DEFAULT false,PRIMARY KEY(room_type,night));
CREATE TABLE IF NOT EXISTS bookings(id serial PRIMARY KEY,ref text UNIQUE NOT NULL,room_type text NOT NULL,checkin date NOT NULL,checkout date NOT NULL,nights int NOT NULL,guests int NOT NULL,name text NOT NULL,email text NOT NULL,phone text NOT NULL,notes text,amount int NOT NULL,status text NOT NULL,hold_expires timestamptz,razorpay_order_id text,created_at timestamptz NOT NULL DEFAULT now(),confirmed_at timestamptz);
CREATE TABLE IF NOT EXISTS payments(id serial PRIMARY KEY,order_id text UNIQUE NOT NULL,booking_ref text,payer_name text NOT NULL,amount int NOT NULL,reference text,remarks text,status text NOT NULL DEFAULT 'created',payment_id text,created_at timestamptz NOT NULL DEFAULT now(),paid_at timestamptz);
CREATE TABLE IF NOT EXISTS enquiries(id serial PRIMARY KEY,kind text NOT NULL,data jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS images(id serial PRIMARY KEY,filename text,mime text NOT NULL,data bytea NOT NULL,caption text,category text,created_at timestamptz NOT NULL DEFAULT now());
INSERT INTO room_types(id,name,description,rate,units,max_guests) VALUES
('luxury','Luxury Suite','A private desert sanctuary shaped by warm textures, considered comfort and the quiet character of Rajasthan.',12000,6,3),
('signature','Signature Suite','A distinctive desert hideaway with thoughtful details and an atmosphere made for memorable journeys.',18000,4,4) ON CONFLICT DO NOTHING;`
const G=globalThis
async function conn(){
  if(G.__tsotdb)return G.__tsotdb
  G.__tsotdb=(async()=>{
    let c
    if(process.env.DATABASE_URL){const {Pool}=await import('pg');const pool=new Pool({connectionString:process.env.DATABASE_URL,max:3});await pool.query(SCHEMA);c={kind:'pg',pool}}
    else{
      if(process.env.NODE_ENV==='production'&&!process.env.ALLOW_LOCAL_DB)throw new Error('DATABASE_URL is not set')
      const {PGlite}=await import('@electric-sql/pglite');const dir=process.env.PGLITE_DIR||'./.data/pglite';(await import('fs')).mkdirSync(dir,{recursive:true});const db=new PGlite(dir);await db.waitReady;await db.exec(SCHEMA);c={kind:'lite',db}
    }
    return c})()
  G.__tsotdb.catch(()=>{G.__tsotdb=null})
  return G.__tsotdb
}
export async function q(sql,params=[]){const c=await conn();return c.kind==='pg'?(await c.pool.query(sql,params)).rows:(await c.db.query(sql,params)).rows}
export async function tx(fn){const c=await conn()
  if(c.kind==='pg'){const cl=await c.pool.connect();try{await cl.query('BEGIN');const r=await fn((s,p=[])=>cl.query(s,p).then(x=>x.rows));await cl.query('COMMIT');return r}catch(e){await cl.query('ROLLBACK');throw e}finally{cl.release()}}
  return c.db.transaction(t=>fn((s,p=[])=>t.query(s,p).then(x=>x.rows)))}
