import pg from 'pg';
import {createClient} from '@supabase/supabase-js';
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).end();
 const token=req.headers.authorization?.replace(/^Bearer /,'');if(!token)return res.status(401).end();
 const s=createClient(process.env.VITE_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error}=await s.auth.getUser(token);if(error||!user||!user.email_confirmed_at)return res.status(401).end();
 const c=new pg.Client({connectionString:process.env.DATABASE_URL});
 try{await c.connect();await c.query('begin');await c.query('select pg_advisory_xact_lock(741205)');const me=(await c.query('select * from public.admins where id=$1',[user.id])).rows[0];if(!me?.enabled)throw Error('Không có quyền');const {action,id,email,password}=req.body||{};
 if(action==='change'){if(typeof password!=='string'||password.length<12)throw Error('Mật khẩu tối thiểu 12 ký tự');const r=await s.auth.admin.updateUserById(user.id,{password});if(r.error)throw r.error;await c.query('update public.admins set must_change=false where id=$1',[user.id]);}
 else {if(me.role!=='super'||me.must_change)throw Error('Không có quyền');
 if(action==='list'){const rows=(await c.query("select a.id,a.enabled,a.must_change,u.email from public.admins a join auth.users u on u.id=a.id where a.role='local' order by u.email")).rows;await c.query('commit');return res.json({rows});}
 if(action==='create'){if(typeof email!=='string'||!email.includes('@')||typeof password!=='string'||password.length<12)throw Error('Email và mật khẩu tối thiểu 12 ký tự');const r=await s.auth.admin.createUser({email,password,email_confirm:true});if(r.error)throw r.error;try{await c.query("insert into public.admins(id,role,must_change) values($1,'local',true)",[r.data.user.id]);}catch(e){await s.auth.admin.deleteUser(r.data.user.id);throw e;}}
 else {const target=(await c.query("select * from public.admins where id=$1 and role='local'",[id])).rows[0];if(!target)throw Error('Không tìm thấy tài khoản khu phố');if(action==='reset'){if(typeof password!=='string'||password.length<12)throw Error('Mật khẩu tối thiểu 12 ký tự');const r=await s.auth.admin.updateUserById(id,{password});if(r.error)throw r.error;await c.query('update public.admins set must_change=true where id=$1',[id]);await c.query('delete from auth.sessions where user_id=$1',[id]);}else if(action==='lock'||action==='unlock'){await c.query('update public.admins set enabled=$2 where id=$1',[id,action==='unlock']);if(action==='lock')await c.query('delete from auth.sessions where user_id=$1',[id]);}else throw Error('Thao tác không hợp lệ');}}
 await c.query('insert into public.admin_audit(actor,target,action) values($1,$2,$3)',[user.id,id||null,action]);await c.query('commit');return res.json({ok:true});
 }catch(e){await c.query('rollback').catch(()=>{});return res.status(400).json({error:'Không thực hiện được thao tác. Kiểm tra quyền và thông tin nhập.'});}finally{await c.end().catch(()=>{})}
}
