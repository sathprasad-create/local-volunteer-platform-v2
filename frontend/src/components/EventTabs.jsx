import { NavLink } from 'react-router-dom';

const tabClass = ({ isActive }) => (
  isActive ? 'pb-1 border-b-2 border-gray-800 font-semibold' : 'pb-1 text-gray-600 hover:text-gray-800'
);

const EventTabs = ({ id, applicantCount, rosterCount }) => (
  <nav className="flex gap-6 border-b mt-4 mb-4">
    <NavLink to={`/organiser/opportunities/${id}/applicants`} className={tabClass}>
      Applicants{applicantCount !== undefined ? ` (${applicantCount})` : ''}
    </NavLink>
    <NavLink to={`/organiser/opportunities/${id}/roster`} className={tabClass}>
      Roster{rosterCount !== undefined ? ` (${rosterCount})` : ''}
    </NavLink>
  </nav>
);

export default EventTabs;
