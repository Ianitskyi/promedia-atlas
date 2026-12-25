import type {Metadata} from 'next';
import {cache} from 'react';
import {env} from 'cloudflare:workers';
import {notFound,redirect} from 'next/navigation';
import Profile,{type ProfileData} from './profile';
import {LOCALES,makeTr,prefix,type Locale} from '@/lib/i18n';
import {registryL10n} from '@/lib/registry-i18n';

const SITE='https://atlas.promedia.report';
type Params={params:Promise<{id:string}>};

// null — картки немає; undefined — файл не вдалося прочитати, тоді картку, як раніше, завантажить браузер.
const load=cache(async(id:string):Promise<ProfileData|null|undefined>=>{
  if(!/^atlas-[a-z0-9-]+$/.test(id))return null;
  try{
    const assets=(env as {ASSETS?:{fetch(input:string):Promise<Response>}}).ASSETS;
    if(!assets)return undefined;
    const r=await assets.fetch(SITE+'/data/profiles/'+id+'.json');
    if(r.status===404)return null;
    if(!r.ok)return undefined;
    const p=await r.json() as ProfileData;
    return p.id===id&&Array.isArray(p.media)?p:null;
  }catch{return undefined}
});

// У готовий HTML для пошуковиків не кладемо контактів із реєстру та імен власників без ЄДРПОУ
// (переважно фізичних осіб): їх довантажує браузер читача, як і раніше.
function publicPart(p:ProfileData):ProfileData{
  return {...p,partial:true,history:undefined,
    entities:Object.fromEntries(Object.entries(p.entities).filter(([,e])=>e.code)),
    media:p.media.map(m=>({...m,contacts:[]}))};
}

const list=(items:string[],max:number)=>[...new Set(items.filter(Boolean))].slice(0,max);

// Непарні лапки з реєстру («Радіо Культура"») прибираємо лише в заголовку й описі для пошуку.
const tidy=(s:string)=>((s.match(/"/g)||[]).length%2?s.replace(/"/g,''):s).replace(/\s+/g,' ').trim();

export async function cardMetadata(id:string,locale:Locale):Promise<Metadata>{
  const p=await load(id);
  if(!p)return {};
  const tr=makeTr(locale),L=registryL10n(locale),name=tidy(L.media(p.name));
  const cities=list(p.media.flatMap(m=>m.locations.map(l=>L.place(l.city))),2);
  // Однакові назви (наприклад, кілька «Люкс ФМ») розрізняємо містом і номером реєстрації.
  const title=[name,cities[0],p.media[0]?.id].filter(Boolean).join(', ')+tr(' — Атлас Медіа',' — Media Atlas');
  const owners=list(Object.values(p.entities).filter(e=>e.code).map(e=>L.org(e.name)),1);
  const description=[name,list(p.media.flatMap(m=>m.categories.map(L.category)),2).join('; '),cities.join(', '),owners[0],tr('Реєстр на','Registry as of')+' '+p.date].filter(Boolean).join('. ')+'.';
  const url=(l:Locale)=>SITE+prefix(l)+'/media/'+id;
  const image=SITE+(locale==='uk'?'/img/og-share.png':'/img/og-share-en.png');
  return {title,description,
    alternates:{canonical:url(locale),languages:{...Object.fromEntries(LOCALES.map(l=>[l,url(l)])),'x-default':url('uk')}},
    openGraph:{type:'website',siteName:locale==='uk'?'ПроМедіа':'ProMedia',url:url(locale),title,description,images:[{url:image,width:1200,height:630}]},
    twitter:{card:'summary_large_image',title,description,images:[image]}};
}

async function MediaCard({id,locale}:{id:string;locale:Locale}){
  const p=await load(id);
  if(p===null)notFound();
  if(p?.community?.id)redirect('https://communities.promedia.report'+prefix(locale)+'/media/?id='+encodeURIComponent(p.community.id));
  return <Profile id={id} locale={locale} initial={p?publicPart(p):null}/>;
}

export const cardPage=(locale:Locale)=>async function MediaPage({params}:Params){return <MediaCard id={(await params).id} locale={locale}/>};
export const cardHead=(locale:Locale)=>async({params}:Params)=>cardMetadata((await params).id,locale);
