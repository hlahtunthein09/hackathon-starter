'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { roles, locations } from '@/features/campusfix/contracts';
import { responsibilityOptions, fixedResponsibility, responsibilityLabel } from '@/features/campusfix/responsibilities';

const labels = { student: 'Student ID', teacher: 'Teacher ID', staff: 'Staff ID', office: 'School registration ID' };

export function RegistrationFields() {
  const [role, setRole] = useState('');
  const [registrationId, setRegistrationId] = useState('');
  const [service, setService] = useState('');
  const [location, setLocation] = useState('');
  const selected = responsibilityOptions.find(option => option.role === role && option.service === service);
  const idLabel = roles.includes(role as typeof roles[number]) ? labels[role as typeof roles[number]] : 'Registration ID';
  return <div className="registration-fields">
    <label htmlFor="registration-role">Community role
      <span className="registration-role-select">
        <select id="registration-role" name="role" required value={role} onChange={event => { setRole(event.target.value); setService(''); setLocation(''); }}>
          <option value="" disabled>Select your role</option>
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
          <option value="staff">Staff</option>
          <option value="office">Office</option>
        </select>
        <ChevronDown size={16} aria-hidden="true"/>
      </span>
    </label>
    <label htmlFor="registration-id">{idLabel}
      <input id="registration-id" type="text" name="registrationId" required minLength={1} maxLength={64}
        value={registrationId} onChange={event => setRegistrationId(event.target.value)}
        autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-describedby="registration-privacy"/>
    </label>
    <p className="field-hint" id="registration-privacy">Private registration only. Use a fictional ID.</p>
    {role === 'staff' ? <div className="registration-responsibility">
      <label htmlFor="registration-service">Responsibility
        <span className="registration-role-select">
          <select id="registration-service" name="service" value={service} required onChange={event => { setService(event.target.value); setLocation(''); }}>
            <option value="" disabled>Select a service</option>
            {responsibilityOptions.filter(option => option.role === 'staff').map(option => <option key={option.service} value={option.service}>{option.label}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true"/>
        </span>
      </label>
      {selected?.locationGroup ? <label htmlFor="registration-location">Building / area
        <span className="registration-role-select">
          <select id="registration-location" name="location" required value={location} onChange={event => setLocation(event.target.value)}>
            <option value="" disabled>Select a location</option>
            {locations.filter(item => item[2] === selected.locationGroup).map(item => <option key={item[0]} value={item[0]}>{item[1]}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true"/>
        </span>
      </label> : <><input type="hidden" name="location" value=""/>{selected && <p className="field-hint registration-scope">Campus-wide</p>}</>}
    </div> : <>
      <input type="hidden" name="service" value={fixedResponsibility(role)}/>
      <input type="hidden" name="location" value=""/>
      {(role === 'teacher' || role === 'office') && <div className="registration-assignment"><span className="field-hint">Responsibility</span><strong>{responsibilityLabel(fixedResponsibility(role))}</strong><span className="field-hint">Campus-wide</span></div>}
    </>}
  </div>;
}
