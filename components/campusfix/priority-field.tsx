import { priorities } from '@/features/campusfix/contracts';
export function PriorityField({value='medium'}:{value?:typeof priorities[number]}) {
 return <fieldset className="priority-field"><legend>Reported priority</legend><p className="muted">Your assessment of urgency, not an official institutional assessment.</p>{priorities.map(priority=><label className="checkbox" key={priority}><input type="radio" name="priority" value={priority} defaultChecked={value===priority} required/><span><strong>{priority[0].toUpperCase()+priority.slice(1)}</strong> — {priority==='low'?'Minor inconvenience.':priority==='medium'?'Meaningful disruption to normal campus activities.':'Requires prompt attention.'}</span></label>)}</fieldset>;
}
