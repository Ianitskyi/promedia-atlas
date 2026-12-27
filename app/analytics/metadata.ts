import type {Metadata} from 'next';
import {LOCALES,makeTr,prefix,type Locale} from '@/lib/i18n';
import {topics} from './topics';

const SITE='https://atlas.promedia.report';

// Без власних метаданих сторінки аналітики успадковували заголовок і hreflang головної.
export function analyticsMetadata(locale:Locale,topic?:string):Metadata{
  const tr=makeTr(locale),t=topics.find(x=>x[0]===topic);
  if(topic&&!t)return {robots:{index:false}};
  const title=(t?tr(t[1],t[2]):tr('Аналітика','Analytics'))+tr(' — Атлас Медіа',' — Media Atlas');
  const description=t?tr(t[3],t[4]):tr('Досліджуйте реєстр','Explore the registry')+'. '+tr('Відкривайте по одному аналітичному аспекту.','Open one analytical aspect at a time.');
  const url=(l:Locale)=>SITE+prefix(l)+'/analytics'+(t?'/'+t[0]:'');
  const image=SITE+(locale==='uk'?'/img/og-share.png':'/img/og-share-en.png');
  return {title,description,
    alternates:{canonical:url(locale),languages:{...Object.fromEntries(LOCALES.map(l=>[l,url(l)])),'x-default':url('uk')}},
    openGraph:{type:'website',siteName:locale==='uk'?'ПроМедіа':'ProMedia',url:url(locale),title,description,images:[{url:image,width:1200,height:630}]},
    twitter:{card:'summary_large_image',title,description,images:[image]}};
}

export const topicHead=(locale:Locale)=>async({params}:{params:Promise<{topic:string}>})=>analyticsMetadata(locale,(await params).topic);
