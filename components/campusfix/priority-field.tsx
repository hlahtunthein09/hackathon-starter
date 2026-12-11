import { priorities } from '@/features/campusfix/contracts';

export function PriorityField({ value = 'medium' }: { value?: typeof priorities[number] }) {
  return <fieldset className="priority-field">
    <legend>How urgently does it need attention?</legend>
    <p className="muted" id="priority-guidance">Reported priority is your assessment, separate from staff progress and community support.</p>
    <div className="priority-options">{priorities.map(priority => <label className={`priority-option priority-option-${priority}`} key={priority} htmlFor={`priority-${priority}`}>
      <input id={`priority-${priority}`} type="radio" name="priority" value={priority} defaultChecked={value === priority} required aria-describedby="priority-guidance"/>
      <span><strong>{priority[0].toUpperCase() + priority.slice(1)}</strong><small>{priority === 'low' ? 'A minor inconvenience' : priority === 'medium' ? 'Disrupts normal campus activities' : 'Needs prompt attention'}</small></span>
    </label>)}</div>
    <p className="muted">For immediate danger, use official emergency channels. CampusFix is not an emergency service.</p>
  </fieldset>;
}
