import {selectedItems,resourceKey} from '../lib/cms/display.mjs';
import {ReadingTools} from './reading-tools';
import {ResourceActions} from './resource-actions';
import {resourceCategory,resourceCategoryLabel} from '../lib/resource-categories.mjs';
import {ResourceCard} from './resource-card';
import {ArrowUpRight,Clock3,CalendarDays} from 'lucide-react';
import {ContentSections,Questions,Inline} from './content';
import {EditorialCover} from "./editorial-cover";
import {Icon} from './icons';
import {SITE} from '../lib/site';
import {type EditorialArticle} from '../lib/editorial';
import {editorialAuthorPhotos} from '../lib/editorial-authors';
export function EditorialArticlePage({article:a,allArticles=[]}:{article:any;allArticles?:any[]}){
 const isBlog=(a as any).resourceType==='blog';
 const contentSections=['franchise-investment-in-india','how-to-find-the-right-franchise-partner-for-your-brand-in-india','low-cost-clothing-franchise-opportunities-in-india'].includes(a.slug)?a.sections.map((section:any,index:number)=>({
  ...section,
  heading:`${String(index+1).padStart(2,'0')}. ${section.heading}`,
  subsections:/^FAQs\b/i.test(section.heading)?section.subsections?.map((question:any,questionIndex:number)=>({
   ...question,
   heading:`${String.fromCharCode(97+questionIndex)}. ${question.heading}`,
  })):section.subsections,
 })):a.sections;
 const authorPhoto=a.authorType==='Person'?editorialAuthorPhotos[a.author]:undefined;
 const author=a.authorType==='Person'&&a.author?{'@type':'Person',name:a.author,...(authorPhoto?{image:new URL(authorPhoto,SITE.url).href}:{})}:{'@type':'Organization',name:a.author||'iFranchise',url:SITE.url+'/about-us'};
 const collection={path:(isBlog?'/resources/blogs':'/resources/articles')+'?category='+resourceCategory(a),label:resourceCategoryLabel(a)};
 const related=selectedItems(a.relatedResources,allArticles.map(x=>({...x,resourceId:resourceKey(x)})),'resourceId')??a.relatedSlugs.map((slug:string)=>allArticles.find(x=>x.slug===slug)).filter(Boolean) as EditorialArticle[];
 const schema=[{'@context':'https://schema.org','@type':isBlog?'BlogPosting':'Article',headline:a.title,description:a.excerpt,abstract:a.introHighlight,audience:{'@type':'Audience',audienceType:a.audience==='brand'?'Franchise brand owners':a.audience==='investor'?'Franchise investors':'Business owners and investors'},isPartOf:{'@type':'CollectionPage',url:SITE.url+collection.path},inLanguage:'en-IN',datePublished:a.date,dateModified:a.date,mainEntityOfPage:SITE.url+a.path,url:SITE.url+a.path,image:new URL(a.image,SITE.url).href,wordCount:a.words,articleSection:a.category,author,publisher:{'@type':'Organization',name:'iFranchise',url:SITE.url,logo:{'@type':'ImageObject',url:SITE.url+'/assets/wordmark.svg'}},citation:a.sources.map((s:any)=>s.url)},{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:SITE.url},{'@type':'ListItem',position:2,name:'Resources',item:SITE.url+'/resources'},{'@type':'ListItem',position:3,name:a.title,item:SITE.url+a.path}]}];
 return <main id="main" className="p-page reading-page" data-article-slug={a.slug}><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/><ResourceActions key={a.path} resource={{path:a.path,title:a.title,type:isBlog?'blog':'article',image:a.image}}/>
 <header className="reading-masthead p-container"><div className="reading-classification"><span>{isBlog?'Blog':'Article'}</span><a href={(isBlog?'/resources/blogs':'/resources/articles')+'?category='+resourceCategory(a)+'#resource-library'}>{resourceCategoryLabel(a)}</a><span>{a.category}</span></div><div className="reading-title-row"><h1 className={isBlog&&a.title.length>70?'reading-title-long':undefined}>{a.title}</h1><p className="reading-deck">{a.excerpt}</p></div><div className="reading-byline"><div className="reading-author">{authorPhoto?<img className="reading-author-photo" src={authorPhoto} alt={a.author} width={42} height={42} decoding="async"/>:<span className="reading-author-mark" aria-hidden="true"/>}<div><strong>{a.author||'iFranchise Editorial'}</strong><span>{a.authorDescription||'Editorial Team at iFranchise'}</span></div></div><time dateTime={a.date}><CalendarDays size={15}/>{new Date(a.date).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</time><span><Clock3 size={15}/>{a.minutes} min read</span></div></header>
 <div className="p-container reading-layout"><div className="reading-main"><figure className={`reading-cover${a.imagePresentation?.fit==='contain'&&a.imagePresentation?.ratio==='original'?' reading-cover-original':''}`}><EditorialCover src={a.image} alt={a.imageAlt} presentation={a.imagePresentation} priority/>{a.imageCaption&&<figcaption>{a.imageCaption}</figcaption>}</figure><article className="reading-body" data-reading-content><div className="reading-introduction"><p><Inline text={a.introHighlight}/></p></div><ContentSections sections={contentSections}/>{a.faqs.length>0&&<section id="questions" className="reading-questions"><h2>Common questions</h2><Questions items={a.faqs.map((f:any)=>({question:f.q,answer:f.a}))}/></section>}{a.sources.length>0&&<section id="sources" className="reading-sources"><h2>Further reading</h2><ul>{a.sources.map((s:any)=><li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}<ArrowUpRight size={16}/></a></li>)}</ul></section>}<div className="reading-next"><div><h2>{a.audience==='brand'?'Discuss your franchise plans':'Explore franchise opportunities'}</h2><p>{a.audience==='brand'?'Talk to us about your business and the next stage of its development.':'Compare businesses, investment requirements and operating formats.'}</p></div><a className="p-button" href={a.audience==='brand'?'/contact-us?journey=brand':'/franchise-opportunities'}>{a.audience==='brand'?'Discuss your brand':'Explore franchises'}<ArrowUpRight size={20}/></a></div></article></div><ReadingTools sections={a.sections} hasFaq={a.faqs.length>0} hasSources={a.sources.length>0}/></div>
 {related.length>0&&<section className="reading-related"><div className="p-container"><div className="reading-related-heading"><h2>Continue reading</h2><a href={collection.path+'#resource-library'}>View this category<ArrowUpRight size={18}/></a></div><div className="journal-grid">{related.map((r:any)=><ResourceCard key={r.slug} item={{...r,type:r.resourceType==='video'?'Video':r.resourceType==='blog'?'Blog':'Article'}}/>)}</div></div></section>}
 </main>;
}
