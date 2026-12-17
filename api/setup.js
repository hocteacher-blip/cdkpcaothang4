import {config,ownerEmail} from '../server/config.js';
import pg from 'pg';
import {createClient} from '@supabase/supabase-js';
import {schema} from '../server/schema-source.js';
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).end();
 const {email}=req.body||{};const cfg=config();
 if(typeof email!=='string'||email.trim().toLowerCase()!==ownerEmail())return res.status(403).json({error:'Chỉ email chủ sở hữu được đăng ký.'});
 if(!cfg.database||!cfg.secret||!cfg.url)return res.status(503).json({error:'Thiếu kết nối PostgreSQL hoặc khóa máy chủ Supabase.'});
 const c=new pg.Client({connectionString:cfg.database,connectionTimeoutMillis:8000});let stage='database';
 try{
 await c.connect();await c.query('begin');await c.query('select pg_advisory_xact_lock(741204)');stage='schema';
 await c.query(schema.replace(/create table (?!if not exists)/gi,'create table if not exists ').replace(/create function /gi,'create or replace function ').replace(/create unique index (?!if not exists)/gi,'create unique index if not exists ').replace(/create policy (\w+) on ([\w.]+)/gi,'drop policy if exists $1 on $2; create policy $1 on $2'));
 const locked=await c.query('select 1 from public.setup_lock limit 1');const superuser=await c.query("select 1 from public.admins where role='super' limit 1");
 if(locked.rowCount||superuser.rowCount){await c.query('rollback');return res.status(409).json({error:'Đã có Super Admin. Hãy đăng nhập hoặc chọn Quên mật khẩu.'});}
 await c.query('commit');stage='email';
 const s=createClient(cfg.url,cfg.secret,{auth:{persistSession:false,autoRefreshToken:false}});
 const redirectTo=(process.env.PUBLIC_SITE_URL||'https://cdkpcaothang4.vercel.app')+'/?admin=1';
 const existing=await c.query('select id from auth.users where lower(email)=$1',[ownerEmail()]);
 let r;if(existing.rowCount){r=await s.auth.resetPasswordForEmail(ownerEmail(),{redirectTo});}else{r=await s.auth.admin.inviteUserByEmail(ownerEmail(),{redirectTo});}
 if(r.error)throw r.error;
 return res.json({ok:true});
 }catch(e){await c.query('rollback').catch(()=>{});console.error('setup',stage,e.code||'',e.message);const messages={database:'Không kết nối được PostgreSQL. Kiểm tra kết nối Supabase trên Vercel.',schema:'Không khởi tạo được bảng dữ liệu. Xem Vercel Logs, mục setup schema.',email:'Không gửi được thư xác minh. Kiểm tra giới hạn gửi thư hoặc cấu hình email Supabase.'};return res.status(400).json({error:messages[stage]+(e.code?' (Mã: '+String(e.code).replace(/[^a-zA-Z0-9_]/g,'')+')':'')});}finally{await c.end().catch(()=>{})}
}
