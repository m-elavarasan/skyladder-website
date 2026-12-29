'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const nodemailer = require('nodemailer');
const {createContactHandler, createMailer} = require('../contact-handler');

async function start(t, options) {
 const server=http.createServer(createContactHandler(options));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 return `http://127.0.0.1:${server.address().port}/contact.php`;
}
const valid = () => new URLSearchParams({name:'A customer',email:'customer@example.com',phone:'+91 90000 00000',message:'Please contact me about a website.',company_website:''});
const post = (url, body, headers={}) => fetch(url,{method:'POST',body,headers});

test('Hostinger transport uses TLS, authenticated sender and visitor reply-to', async () => {
 const original=nodemailer.createTransport;
 let options, message;
 nodemailer.createTransport = config => {options=config;return {sendMail:async mail=>{message=mail;return {accepted:['hi@skyladderindia.com']}}}};
 try {
  const send=createMailer({SMTP_USER:'hi@skyladderindia.com',SMTP_PASS:'test-only-password'});
  await send({name:'A customer',email:'customer@example.com',phone:'',message:'Please contact me.',service:'AI & automation',company:'Example shop'});
  assert.equal(options.host,'smtp.hostinger.com');
  assert.equal(options.port,465);
  assert.equal(options.secure,true);
  assert.equal(options.requireTLS,true);
  assert.equal(options.auth.user,'hi@skyladderindia.com');
  assert.equal(message.from.address,'hi@skyladderindia.com');
  assert.equal(message.to,'hi@skyladderindia.com');
  assert.equal(message.replyTo,'customer@example.com');
  assert.match(message.text,/Please contact me\./);
  assert.match(message.text,/Service interest: AI & automation/);
  assert.match(message.text,/Company: Example shop/);
 } finally { nodemailer.createTransport=original; }
});

test('valid enquiry is passed to the mailer once and returns success', async t => {
 const sent=[];
 const url=await start(t,{sendMail:async enquiry=>sent.push(enquiry)});
 const response=await post(url,valid());
 assert.equal(response.status,200);
 assert.equal((await response.json()).ok,true);
 assert.equal(sent.length,1);
 assert.deepEqual(sent[0],{name:'A customer',email:'customer@example.com',phone:'+91 90000 00000',message:'Please contact me about a website.'});
});

test('optional project details reach the mailer and unsafe details are rejected', async t => {
 const sent=[];
 const url=await start(t,{sendMail:async enquiry=>sent.push(enquiry)});
 const enquiry=valid();
 for (const [key,value] of Object.entries({company:'Example shop',service:'AI & automation',stage:'Growing my business',timeline:'Within 1–3 months',budget:'Let’s discuss',source:'Friend or referral'})) enquiry.set(key,value);
 assert.equal((await post(url,enquiry)).status,200);
 assert.equal(sent[0].company,'Example shop');
 assert.equal(sent[0].service,'AI & automation');
 assert.equal(sent[0].source,'Friend or referral');
 const bad=valid();bad.set('company','Injected\nheader');
 assert.equal((await post(url,bad)).status,400);
 const repeated=valid();repeated.append('service','one');repeated.append('service','two');
 assert.equal((await post(url,repeated)).status,400);
 assert.equal(sent.length,1);
});

test('malformed, injected and automated submissions do not reach the mailer', async t => {
 const sent=[];
 const url=await start(t,{sendMail:async enquiry=>sent.push(enquiry)});
 const duplicate=valid();duplicate.append('email','other@example.com');
 assert.equal((await post(url,duplicate)).status,400);
 const injected=valid();injected.set('email','someone@example.com\r\nBcc:attacker@example.com');
 assert.equal((await post(url,injected)).status,400);
 assert.equal((await post(url,valid(),{Origin:'https://untrusted.example'})).status,403);
 const robot=valid();robot.set('company_website','spam.example');
 assert.equal((await post(url,robot)).status,200);
 const large=valid();large.set('message','a'.repeat(33000));
 assert.equal((await post(url,large)).status,413);
 assert.equal(sent.length,0);
});

test('mail errors and missing configuration fail safely, and submissions are limited', async t => {
 assert.equal(createMailer({}),null);
 assert.equal(createMailer({SMTP_USER:'hi@skyladderindia.com',SMTP_PASS:'test',SMTP_PORT:'25'}),null);
 const failing=await start(t,{sendMail:async()=>{throw Object.assign(new Error('secret details'),{code:'ETEST'})}});
 const response=await post(failing,valid());
 assert.equal(response.status,503);
 assert.doesNotMatch(await response.text(),/secret details/);
 const unconfigured=await start(t,{sendMail:null});
 assert.equal((await post(unconfigured,valid())).status,503);
 const limited=await start(t,{sendMail:async()=>{}});
 for(let i=0;i<25;i++) assert.equal((await post(limited,valid())).status,200);
 const blocked=await post(limited,valid());
 assert.equal(blocked.status,429);
 assert.ok(Number(blocked.headers.get('retry-after'))>0);
});

test('proxy requests without socket remoteAddress still succeed', async () => {
 const {EventEmitter} = require('node:events');
 const sent=[];
 const handler=createContactHandler({sendMail:async enquiry=>sent.push(enquiry)});
 const req=Object.assign(new EventEmitter(),{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded','x-forwarded-for':'203.0.113.10'},socket:{}});
 let status, body='';
 const res={headersSent:false,setHeader(){},writeHead(code){status=code;this.headersSent=true;},end(chunk){if(chunk)body+=chunk;}};
 handler(req,res);
 req.emit('data',Buffer.from(valid().toString()));
 req.emit('end');
 await new Promise(resolve=>setTimeout(resolve,20));
 assert.equal(status,200);
 assert.equal(JSON.parse(body).ok,true);
 assert.equal(sent.length,1);
});
