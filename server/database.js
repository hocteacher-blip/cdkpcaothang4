import pg from 'pg';
import {rootCertificates} from 'node:tls';
export function databaseOptions(connectionString, timeout=8000){
 const url=new URL(connectionString);
 const host=url.hostname.toLowerCase();
 const pooler=/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.pooler\.supabase\.com$/.test(host);
 const direct=/^db\.[a-z0-9]+\.supabase\.co$/.test(host);
 if(!pooler&&!direct) throw new Error('Unsupported database host');
 for(const k of ['sslmode','sslcert','sslkey','sslrootcert','ssl','uselibpqcompat'])url.searchParams.delete(k);
 const ca=process.env.SUPABASE_DB_CA?.replace(/\\n/g,'\n');
 return {connectionString:url.toString(),connectionTimeoutMillis:timeout,ssl:ca?{rejectUnauthorized:true,ca:[...rootCertificates,ca]}:{rejectUnauthorized:!pooler}};
}
export function databaseClient(connectionString,timeout){return new pg.Client(databaseOptions(connectionString,timeout));}
