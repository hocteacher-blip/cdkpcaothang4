import {randomBytes} from 'node:crypto';
import {config,ownerEmail} from '../server/config.js';
import {databaseClient} from '../server/database.js';
import {createClient} from '@supabase/supabase-js';
import {schema} from '../server/schema-source.js';
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).end();
 const {email}=req.body||{};const cfg=config();
 if(typeof email!=='string'||email.trim().toLowerCase()!==ownerEmail())return res.status(403).json({error:'Chỉ email chủ sở hữu được đăng ký.'});
 if(!cfg.database||!cfg.secret||!cfg.url)return res.status(503).json({error:'Thiếu kết nối PostgreSQL hoặc khóa máy chủ Supabase.'});
 if(!process.env.RESEND_API_KEY||!process.env.MAIL_FROM)return res.status(503).json({error:'Chưa cấu hình gửi mật khẩu qua email: cần RESEND_API_KEY và MAIL_FROM trên Vercel.'});
 const c=databaseClient(cfg.database,8000);let stage='database';
 try{
 await c.connect();await c.query('begin');await c.query('select pg_advisory_xact_lock(741204)');stage='schema';
 await c.query(schema.replace(/create table (?!if not exists)/gi,'create table if not exists ').replace(/create function /gi,'create or replace function ').replace(/create unique index (?!if not exists)/gi,'create unique index if not exists ').replace(/create policy (\w+) on ([\w.]+)/gi,'drop policy if exists $1 on $2; create policy $1 on $2'));
 const locked=await c.query('select 1 from public.setup_lock limit 1');const superuser=await c.query("select 1 from public.admins where role='super' limit 1");
 if(locked.rowCount||superuser.rowCount){await c.query('rollback');return res.status(409).json({error:'Đã có Super Admin. Hãy đăng nhập hoặc chọn Quên mật khẩu.'});}
 await c.query('create table if not exists public.owner_mail_limit (id integer primary key, sent_at timestamptz not null)');await c.query('alter table public.owner_mail_limit enable row level security');await c.query('revoke all on public.owner_mail_limit from anon, authenticated');
 const limit=await c.query("select 1 from public.owner_mail_limit where id=1 and sent_at > now()-interval '5 minutes'");if(limit.rowCount){await c.query('rollback');return res.status(429).json({error:'Vui lòng chờ 5 phút trước khi gửi lại mật khẩu.'});}
 await c.query('insert into public.owner_mail_limit values(1,now()) on conflict(id) do update set sent_at=excluded.sent_at');await c.query('commit');stage='email';
 const s=createClient(cfg.url,cfg.secret,{auth:{persistSession:false,autoRefreshToken:false}});
 const password='Aa9!'+randomBytes(24).toString('base64url');
 const existing=await c.query('select id from auth.users where lower(email)=$1',[ownerEmail()]);
 const r=existing.rowCount?await s.auth.admin.updateUserById(existing.rows[0].id,{password,email_confirm:true}):await s.auth.admin.createUser({email:ownerEmail(),password,email_confirm:true});
 if(r.error)throw r.error;
 await c.query('delete from auth.sessions where user_id=$1',[r.data.user.id]);
 const mail=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.MAIL_FROM,to:[ownerEmail()],subject:'Hà Lầm Smart Community – Mật khẩu Super Admin',text:'Tài khoản: '+ownerEmail()+'\nMật khẩu tạm thời: '+password+'\nĐăng nhập: https://cdkpcaothang4.vercel.app/?admin=1\nHãy đổi mật khẩu ngay sau khi đăng nhập. Không chia sẻ thư này.'})});
 if(!mail.ok)throw Object.assign(new Error('Mail delivery rejected'),{code:'MAIL_'+mail.status});
 return res.json({ok:true});
 }catch(e){await c.query('rollback').catch(()=>{});console.error('setup',stage,e.code||'',e.message);const messages={database:'Không kết nối được PostgreSQL. Kiểm tra kết nối Supabase trên Vercel.',schema:'Không khởi tạo được bảng dữ liệu. Xem Vercel Logs, mục setup schema.',email:'Không gửi được mật khẩu. Kiểm tra cấu hình Resend và địa chỉ gửi MAIL_FROM.'};return res.status(400).json({error:messages[stage]+(e.code?' (Mã: '+String(e.code).replace(/[^a-zA-Z0-9_]/g,'')+')':'')});}finally{await c.end().catch(()=>{})}
}
