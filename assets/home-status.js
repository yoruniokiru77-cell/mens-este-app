'use strict';
// Display-only availability calculation. Never creates or changes reservations.
(() => {
  const MINUTE=60000,JST=9*60*MINUTE;
  function businessDay(now,cutoff=3){return new Date(now+JST-cutoff*60*MINUTE).toISOString().slice(0,10);}
  const midnight=day=>Date.parse(day+'T00:00:00+09:00');
  function minuteOf(time,cutoff){const [h,m]=String(time||'00:00').split(':').map(Number);return (h<cutoff?h+24:h)*60+(m||0);}
  const format=minutes=>String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
  function isoTime(value){const s=String(value||'');return Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s)?s:s+'Z');}
  function summarize({therapists,shifts,reservations,now=Date.now(),cutoff=3,minCourse=60}){
    const day=businessDay(now,cutoff),base=midnight(day),nowMin=Math.ceil((now-base)/MINUTE);
    const working=shifts.filter(s=>s.date===day&&s.status==='approved'&&!s.is_dayoff_request&&!['absent','pre_absent','noshow'].includes(s.attendance_type));
    const matches=(row,t)=>row.therapist_id?row.therapist_id===t.id:row.therapist_name===t.name;
    return therapists.filter(t=>t.active!==false&&working.some(s=>matches(s,t))).map(t=>{
      const windows=working.filter(s=>matches(s,t)).map(s=>{const start=minuteOf(s.start_time,cutoff);let end=minuteOf(s.end_time,cutoff);if(end<=start)end+=1440;return{start,end,room:s.room_name||''};}).sort((a,b)=>a.start-b.start);
      const bookings=reservations.filter(r=>r.status!=='cancelled'&&matches(r,t)).map(r=>{const start=Math.round((isoTime(r.date)-base)/MINUTE),duration=Number(r.course_min)||60;return{id:r.id,start,end:start+duration,duration,pending:!!(r.is_hime&&!r.is_hime_approved)};}).filter(r=>Number.isFinite(r.start)).sort((a,b)=>a.start-b.start);
      const raw=t.interval??t.interval_min;const interval=raw==null?30:Math.max(0,Number(raw)||0);
      let earliest=null;
      for(const shift of windows){let candidate=Math.max(nowMin,shift.start);if(candidate>=shift.end)continue;
        for(const r of bookings){if(r.end+interval<=candidate)continue;if(r.start>=candidate+minCourse+interval)break;candidate=Math.max(candidate,r.end+interval);}
        if(candidate+minCourse<=shift.end){earliest=candidate;break;}
      }
      return {id:t.id,name:t.name,windows,bookings,earliest,status:earliest!==null?'available':windows.every(s=>s.end<=nowMin)?'finished':'full',interval,day};
    }).sort((a,b)=>(a.earliest??Infinity)-(b.earliest??Infinity)||a.name.localeCompare(b.name,'ja'));
  }
  const api={businessDay,midnight,minuteOf,format,summarize};
  if(typeof window!=='undefined')window.SalonHomeStatus=api;
  if(typeof module!=='undefined')module.exports=api;
})();
