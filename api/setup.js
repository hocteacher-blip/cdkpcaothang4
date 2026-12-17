import {config,ownerEmail} from '../server/config.js';
import pg from 'pg';
import {createClient} from '@supabase/supabase-js';
import {schema} from '../server/schema-source.js';
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).end();
 const {email}=req.body||{};
 if(typeof email!=='string'||email.trim().toLowerCase()!==ownerEmail())return res.status(403).json({error:'Chỉ email chủ sở hữu đã định trước được đăng ký.'});
 if(!config().database||!config().secret)return res.status(503).json({error:'Thiếu cấu hình máy chủ'});
 const c=new pg.Client({connectionString:config().database,connectionTimeoutMillis:5000});let created;
 try{await c.connect();await c.query('begin');await c.query('select pg_advisory_xact_lock(741204)');const t=await c.query("select to_regclass('public.admins') as t");if(!t.rows[0].t)await c.query(schema);const a=await c.query('select count(*) from public.setup_lock');if(Number(a.rows[0].count)||(await c.query("select 1 from public.admins where role='super' limit 1")).rowCount)throw Error('Ứng dụng đã được thiết lập');
 const s=createClient(config().url,config().secret,{auth:{persistSession:false,autoRefreshToken:false}});const r=await s.auth.admin.inviteUserByEmail(ownerEmail(),{redirectTo:(process.env.PUBLIC_SITE_URL||'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL)+'/?admin=1'});if(r.error)throw r.error;created={s,id:r.data.user.id};await c.query("insert into public.admins(id,role) values($1,'super')",[created.id]);await c.query('insert into public.setup_lock values(1)');await c.query('commit');return res.json({ok:true});
 }catch(e){await c.query('rollback').catch(()=>{});if(created)await created.s.auth.admin.deleteUser(created.id).catch(()=>{});return res.status(400).json({error:e.message==='Ứng dụng đã được thiết lập'?e.message:'Thiết lập thất bại. Kiểm tra cấu hình hoặc tài khoản đã tồn tại.'});}finally{await c.end().catch(()=>{})}
}
