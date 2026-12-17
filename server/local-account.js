export const localDomain='accounts.halam.invalid';
export function localEmail(value){const name=String(value??'').trim().toLowerCase();if(!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(name))throw Error('Tên đăng nhập phải có 3–40 ký tự, chỉ dùng chữ không dấu, số, dấu chấm, gạch ngang hoặc gạch dưới.');return `${name}@${localDomain}`;}
export function loginEmail(value){const name=String(value??'').trim().toLowerCase();return name.includes('@')?name:localEmail(name);}
