import {databaseClient} from '../server/database.js';
import {config} from '../server/config.js';

// Seed once, never recreate demos after administrators delete them.
const articles=[
  [
    "schedule",
    "Tra cứu lịch sinh hoạt theo ngày, tuần, tháng, năm",
    "Bài minh họa: sử dụng các nút Ngày, Tuần, Tháng, Năm và chọn ngày để xem hoạt động trong khoảng thời gian phù hợp."
  ],
  [
    "schedule",
    "Thông tin cần xem trước khi tham gia hoạt động",
    "Bài minh họa: kiểm tra tên hoạt động, thời gian, địa điểm, nội dung và lưu ý được cán bộ khu phố cập nhật trên ứng dụng."
  ],
  [
    "schedule",
    "Theo dõi thay đổi lịch sinh hoạt",
    "Bài minh họa: khi lịch được điều chỉnh, thông tin mới sẽ hiển thị trên ứng dụng. Bà con nên kiểm tra lại trước khi đến tham gia."
  ],
  [
    "meeting",
    "Gợi ý nội dung họp khu phố định kỳ",
    "Bài minh họa về một buổi họp định kỳ: rà soát công việc chung, trao đổi ý kiến của bà con và thống nhất nhiệm vụ tiếp theo. Lịch họp chính thức sẽ được cập nhật tại mục Lịch sinh hoạt."
  ],
  [
    "meeting",
    "Góp ý xây dựng khu phố văn minh",
    "Bài minh họa về việc tiếp nhận ý kiến cư dân đối với vệ sinh môi trường, an toàn và cảnh quan khu phố. Bà con có thể theo dõi các cuộc họp chính thức trên ứng dụng."
  ],
  [
    "meeting",
    "Chuẩn bị nội dung sinh hoạt tổ dân cư",
    "Bài minh họa cho thông báo chuẩn bị nội dung sinh hoạt: tổng hợp kiến nghị, đề xuất giải pháp và trao đổi kế hoạch cộng đồng."
  ],
  [
    "organizations",
    "Sinh hoạt Chi hội Phụ nữ",
    "Bài minh họa cho hoạt động giao lưu, chia sẻ kinh nghiệm xây dựng gia đình văn hóa và vận động giữ gìn vệ sinh môi trường."
  ],
  [
    "organizations",
    "Hoạt động của Chi đoàn thanh niên",
    "Bài minh họa cho chương trình tình nguyện hỗ trợ người dân sử dụng công nghệ số và tham gia làm đẹp khu dân cư."
  ],
  [
    "organizations",
    "Gặp mặt Hội Cựu chiến binh và Người cao tuổi",
    "Bài minh họa cho buổi gặp mặt, chia sẻ kinh nghiệm, thăm hỏi hội viên và phát huy tinh thần đoàn kết."
  ],
  [
    "culture",
    "Giao lưu văn nghệ khu phố",
    "Bài minh họa cho một chương trình giao lưu với các tiết mục ca múa, đọc thơ và biểu diễn do bà con chuẩn bị."
  ],
  [
    "culture",
    "Không gian đọc sách và sinh hoạt cộng đồng",
    "Bài minh họa cho hoạt động khuyến đọc, chia sẻ sách và các trò chơi giao lưu dành cho thiếu nhi và gia đình."
  ],
  [
    "culture",
    "Giữ gìn nét đẹp văn hóa địa phương",
    "Bài minh họa về việc tìm hiểu truyền thống, ứng xử văn minh và xây dựng nếp sống đẹp trong khu phố."
  ],
  [
    "sports",
    "Giao lưu cầu lông cộng đồng",
    "Bài minh họa cho hoạt động thể thao giao lưu, khuyến khích rèn luyện sức khỏe và tinh thần fair-play."
  ],
  [
    "sports",
    "Phong trào đi bộ rèn luyện sức khỏe",
    "Bài minh họa cho hoạt động đi bộ phù hợp thể trạng, kết nối bà con và duy trì thói quen vận động."
  ],
  [
    "sports",
    "Giao lưu bóng chuyền hơi",
    "Bài minh họa cho giải giao lưu bóng chuyền hơi giữa các nhóm dân cư nhằm tăng cường đoàn kết và sức khỏe."
  ],
  [
    "registration",
    "Hướng dẫn đăng ký hoạt động trực tuyến",
    "Bài minh họa: mở Lịch sinh hoạt, chọn hoạt động đang mở đăng ký, nhập họ tên và số điện thoại, rồi gửi đăng ký. Không cần tạo tài khoản cư dân."
  ],
  [
    "registration",
    "Kiểm tra thông tin trước khi gửi đăng ký",
    "Bài minh họa: đọc kỹ thông tin ngày, giờ và địa điểm của hoạt động. Kiểm tra số điện thoại để ban tổ chức có thể liên hệ khi cần."
  ],
  [
    "registration",
    "Đăng ký tham gia hoạt động tình nguyện",
    "Bài minh họa cho thông báo mời đăng ký hoạt động tình nguyện. Chỉ đăng ký khi hoạt động thật được admin mở đăng ký trong lịch."
  ],
  [
    "qr",
    "Cách quét mã QR truy cập ứng dụng",
    "Bài minh họa: mở camera điện thoại hoặc ứng dụng quét QR, hướng camera vào mã và nhấn vào liên kết hiện lên để truy cập."
  ],
  [
    "qr",
    "Chia sẻ mã QR cho người thân",
    "Bài minh họa: chọn Mã QR chung, tải ảnh mã QR về và chia sẻ cho bà con để truy cập đúng website cộng đồng."
  ],
  [
    "qr",
    "Mã QR dành riêng cho từng hoạt động",
    "Bài minh họa: trong Lịch sinh hoạt, chọn QR hoạt động để mở mã dẫn đến đúng hoạt động, giúp việc xem thông tin và đăng ký thuận tiện hơn."
  ],
  [
    "general",
    "Hướng dẫn theo dõi thông báo khu phố",
    "Bài minh họa: theo dõi các thông báo và tin tức được quản trị viên đăng tải trong từng chuyên mục của ứng dụng."
  ],
  [
    "general",
    "Điểm danh khi tham gia hoạt động",
    "Bài minh họa: cán bộ quản trị có thể kiểm tra danh sách đã đăng ký và đánh dấu tham gia thực tế. Thông tin cá nhân không hiển thị công khai."
  ],
  [
    "general",
    "Tổng hợp và báo cáo hoạt động cộng đồng",
    "Bài minh họa: cán bộ quản trị được phân quyền có thể xem số lượng đăng ký, số người đã điểm danh và xuất bảng Excel theo khoảng thời gian."
  ]
];
const migration='community-content-v1';
async function prepareCommunityContent(db){
 const table=await db.query("select to_regclass('public.community_content_migrations') as t");
 if(table.rows[0]?.t&&(await db.query('select 1 from public.community_content_migrations where name=$1',[migration])).rowCount)return true;
 await db.query('begin');
 try{
  await db.query('select pg_advisory_xact_lock(741206)');
  await db.query(`create table if not exists public.community_content_migrations(name text primary key, applied_at timestamptz not null default now());
   alter table public.community_content_migrations enable row level security;
   revoke all on public.community_content_migrations from public,anon,authenticated;
   alter table public.notices add column if not exists category text default 'general';
   alter table public.notices add column if not exists is_demo boolean default false;
   alter table public.events add column if not exists category text default 'general';
   alter table public.events add column if not exists organizer text default '';
   alter table public.events add column if not exists notes text default '';`);
  // New columns intentionally allow null so older JSON backups remain restorable.
  const done=await db.query('select 1 from public.community_content_migrations where name=$1',[migration]);
  if(!done.rowCount){
   const rows=articles.map(([category,title,body],i)=>({id:'ca047000-0000-4000-8000-'+String(i+1).padStart(12,'0'),category,title,body,position:i}));
   await db.query(`insert into public.notices(id,title,body,category,is_demo,created_at)
    select x.id::uuid,x.title,x.body,x.category,true,now()-(x.position*interval '1 second')
    from jsonb_to_recordset($1::jsonb) as x(id text,title text,body text,category text,position integer) on conflict(id) do nothing`,[JSON.stringify(rows)]);
   await db.query('insert into public.community_content_migrations(name) values($1)',[migration]);
   await db.query("select pg_notify('pgrst','reload schema')");
  }
  await db.query('commit');return true;
 }catch(error){await db.query('rollback').catch(()=>{});throw error}
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).end();
 const c=config();let setup=false,ready=false,contentReady=false;
 if(c.database&&c.secret&&c.url&&c.key){
  const db=databaseClient(c.database,5000);
  try{
   await db.connect();
   const t=await db.query("select to_regclass('public.setup_lock') as t");
   ready=t.rows[0].t?Number((await db.query('select count(*) from public.setup_lock')).rows[0].count)>0:false;
   setup=!ready;
   if(ready)try{contentReady=await prepareCommunityContent(db)}catch(error){console.error('community-content migration',error.code||'unknown');}
  }catch{setup=false;}finally{await db.end().catch(()=>{})}
 }
 return res.json({url:c.url||null,key:c.key||null,setup,ready,contentReady});
}
