'use strict';

const net = require('node:net');
const nodemailer = require('nodemailer');

const MAX_BODY = 32768;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 25;
const MAX_CLIENTS = 10000;
const EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const CONTACT_ERROR = 'The enquiry service is temporarily unavailable. Please email us instead.';

function validText(value, max, multiline = false) {
 const controls = multiline ? /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/ : /[\x00-\x1f\x7f]/;
 return typeof value === 'string' && [...value].length <= max && !controls.test(value);
}

function createMailer(env = process.env) {
 const user = env.SMTP_USER || 'hi@skyladderindia.com';
 const password = env.SMTP_PASS;
 const to = env.CONTACT_TO || 'hi@skyladderindia.com';
 const host = env.SMTP_HOST || 'smtp.hostinger.com';
 const port = Number(env.SMTP_PORT || 465);
 if (!password || !EMAIL.test(user) || !EMAIL.test(to) || ![465,587].includes(port)) return null;
 const transporter = nodemailer.createTransport({host, port, secure:port === 465, requireTLS:true, auth:{user, pass:password}, connectionTimeout:10000, greetingTimeout:10000, socketTimeout:15000, disableFileAccess:true, disableUrlAccess:true});
 return enquiry => transporter.sendMail({
  from:{name:'Skyladder Website', address:user}, to, replyTo:enquiry.email,
  subject:'New Skyladder website enquiry',
  text:`New website enquiry\n\nName: ${enquiry.name}\nEmail: ${enquiry.email}\nPhone: ${enquiry.phone || 'Not provided'}${Object.entries({Company:enquiry.company, 'Service interest':enquiry.service, 'Business stage':enquiry.stage, Timeline:enquiry.timeline, Budget:enquiry.budget, 'Found us through':enquiry.source}).filter(([, value]) => value).map(([label, value]) => `\n${label}: ${value}`).join('')}\n\nMessage:\n${enquiry.message}`
 });
}

function clientKey(req) {
 const remote = req.socket?.remoteAddress || '';
 if (net.isIP(remote)) return remote;
 const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
 return net.isIP(forwarded) ? forwarded : 'unknown';
}

function createContactHandler({sendMail = createMailer(), now = Date.now} = {}) {
 const attempts = new Map();
 function respond(res, status, message) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'});
  res.end(JSON.stringify({ok:status === 200, message}));
 }
 return (req, res) => {
  if (req.method !== 'POST') {res.setHeader('Allow','POST'); return respond(res,405,'Method not allowed.');}
  const origin = req.headers.origin;
  const host = req.headers.host || '';
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  if (origin && !['https://skyladderindia.com','https://www.skyladderindia.com'].includes(origin) && !(local && origin === `http://${host}`)) return respond(res,403,'Please submit the form from our website.');
  if (!/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return respond(res,415,'Please check the form and try again.');
  if (Number(req.headers['content-length'] || 0) > MAX_BODY) { req.resume(); return respond(res,413,'The enquiry is too large.'); }
  let size=0, chunks=[], oversized=false;
  req.on('data', chunk => {
   size += chunk.length;
   if (size > MAX_BODY) { if (!oversized) respond(res,413,'The enquiry is too large.'); oversized=true; chunks=[]; }
   else if (!oversized) chunks.push(chunk);
  });
  req.on('end', async () => {
   if (oversized) return;
   const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
   const optionalFields = ['company','service','stage','timeline','budget','source'];
   const fields = ['name','email','phone','message','company_website',...optionalFields];
   if (fields.some(field => form.getAll(field).length > 1)) return respond(res,400,'Please check the form and try again.');
   if ((form.get('company_website') || '').trim()) return respond(res,200,'Enquiry received.');
   const enquiry = Object.fromEntries(fields.slice(0,4).map(field => [field,(form.get(field) || '').trim()]));
   for (const field of optionalFields) { const value = (form.get(field) || '').trim(); if (value) enquiry[field] = value; }
   if (!enquiry.name || !enquiry.message || !validText(enquiry.name,100) || !validText(enquiry.email,254) || !EMAIL.test(enquiry.email) || !validText(enquiry.phone,40) || !validText(enquiry.message,4000,true) || optionalFields.some(field => !validText(enquiry[field] || '', 150))) return respond(res,400,'Please check the form and try again.');
   const ip = clientKey(req);
   const time = now();
   for (const [key,entry] of attempts) if (time - entry.start >= WINDOW_MS) attempts.delete(key);
   let entry = attempts.get(ip);
   if (!entry) { if (attempts.size >= MAX_CLIENTS) return respond(res,503,CONTACT_ERROR); entry={start:time,count:0}; attempts.set(ip,entry); }
   if (entry.count >= MAX_REQUESTS) {res.setHeader('Retry-After',String(Math.max(1,Math.ceil((WINDOW_MS-(time-entry.start))/1000)))); return respond(res,429,'Too many enquiries. Please try again in a little while or email us.');}
   entry.count++;
   if (!sendMail) return respond(res,503,CONTACT_ERROR);
   try { await sendMail(enquiry); return respond(res,200,'Enquiry sent.'); }
   catch (error) { console.error('Contact mail delivery failed:', typeof error?.code === 'string' ? error.code : 'SMTP_ERROR'); return respond(res,503,CONTACT_ERROR); }
  });
  req.on('error', () => { if (!res.headersSent) respond(res,400,'Please check the form and try again.'); });
 };
}

module.exports = {createContactHandler, createMailer};
