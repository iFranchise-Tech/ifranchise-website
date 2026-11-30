import {JobApplicationForm} from './job-application';
import {Icon} from './icons';

function JobList({items}:{items:string[]}){
 return <ul>{items.map(item=><li key={item}>{item}</li>)}</ul>;
}

export function JobDetail({job}:{job:any}){
 const intern=job.type==='Internship';
 const grouped=job.responsibilityGroups?.length>0;
 const facts=[['Department',job.dept],['Work arrangement',job.mode],['Experience',job.experience],['Engagement',intern?job.duration+' internship':'Full-time']].filter(([,value])=>value);
 const details=[['Location',job.location],['Schedule',job.workingDays],['Hours',job.workingHours]].filter(([,value])=>value);
 const emailHref=job.applyEmail?'mailto:'+job.applyEmail+'?subject='+encodeURIComponent(job.applySubject||'Application – '+job.title):undefined;
 return <main id="main" className="job-page"><div className="job-wrap">
  <header className="job-heading"><p className="job-department">{job.dept} · {job.type}</p><h1>{job.title}</h1><p>{job.tagline}</p></header>
  <div className="job-layout">
   <article className="job-body">
    {job.aboutCompany?.length>0&&<section><h2>About iFranchise</h2>{job.aboutCompany.map((paragraph:string)=><p key={paragraph}>{paragraph}</p>)}</section>}
    <section><h2>About the role</h2><p>{job.aboutRole||job.about}</p></section>
    <section><h2>{grouped?'Key responsibilities':'What you’ll do'}</h2>
     {grouped?job.responsibilityGroups.map((group:{heading:string;items:string[]})=><div className="job-responsibility-group" key={group.heading}><h3>{group.heading}</h3><JobList items={group.items}/></div>):<JobList items={job.responsibilities}/>}
    </section>
    {grouped?<>
     <section><h2>Required skills</h2><JobList items={job.keySkills||[]}/></section>
     <section><h2>Preferred qualifications</h2><JobList items={job.requirements||[]}/></section>
    </>:<section><h2>What you’ll bring</h2><JobList items={[...new Set<string>([...(job.keySkills||[]),...(job.requirements||[])])]}/></section>}
    {job.qualities?.length>0&&<section><h2>What we’re looking for</h2><JobList items={job.qualities}/></section>}
    {job.growthPath?.length>0&&<section><h2>Growth path</h2><JobList items={job.growthPath}/></section>}
    {job.benefits?.length>0?<section><h2>Perks &amp; benefits</h2><JobList items={job.benefits}/></section>:<section><h2>{intern?'Learning & compensation':'Working with us'}</h2><p>{job.whyJoin}</p>{(job.stipend||job.salary)&&<div className="job-compensation"><strong>{intern?'Compensation':'Compensation & expenses'}</strong><p>{job.stipend||job.salary}</p></div>}</section>}
    <section id="apply" className="job-apply"><h2>Apply for this role</h2>
     {job.applyNote&&<p>{job.applyNote}</p>}
     {job.showApplyEmail!==false&&emailHref&&<p><a href={emailHref}>Email your resume to {job.applyEmail}</a></p>}
     <JobApplicationForm job={job}/>
    </section>
   </article>
   <aside className="job-sidebar"><h2>Role details</h2><dl className="job-key-facts">{facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><dl className="job-secondary-facts">{details.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><a className="button" href="#apply">Apply for this role <Icon name="arrow"/></a><a className="job-back" href="/careers#open-roles">View all open roles</a></aside>
  </div>
 </div></main>;
}
