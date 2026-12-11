import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axiosInstance from '../axiosConfig';
import { useAuth } from '../context/AuthContext';
import EventTabs from '../components/EventTabs';

const copyText = async (text) => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const box = document.createElement('textarea');
  box.value = text;
  document.body.appendChild(box);
  box.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(box);
  if (!copied) throw new Error('Copy failed');
};

const Roster = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const load = useCallback(() => {
    setError('');
    axiosInstance.get(`/api/opportunities/${id}/roster`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then((res) => setData(res.data))
      .catch((err) => {
        setData(null);
        setError(err.response?.data?.message || 'Could not load the roster. Check your connection and try again.');
      });
  }, [id, user.token]);

  useEffect(() => { load(); }, [load]);

  const copyEmails = async () => {
    const emails = data.volunteers.map((v) => v.email);
    try {
      await copyText(emails.join(', '));
      setToast(`${emails.length} ${emails.length === 1 ? 'email' : 'emails'} copied. Paste them into your email app.`);
    } catch {
      setToast('Could not copy. Select the emails below and copy them yourself.');
    }
  };

  if (error) {
    return (
      <div className="max-w-3xl mx-auto mt-10 px-4">
        <Link to="/organiser/opportunities" className="text-sm underline">Back to my opportunities</Link>
        <EventTabs id={id} />
        <div className="border-2 border-red-700 text-red-700 rounded p-2 my-3 font-semibold">{error}</div>
        <button type="button" onClick={load} className="border border-gray-800 px-3 py-1 rounded text-sm">Try again</button>
      </div>
    );
  }

  if (!data) return <div className="max-w-3xl mx-auto mt-10 px-4">Loading...</div>;

  const { opportunity, volunteers } = data;
  const empty = volunteers.length === 0;

  return (
    <div className="max-w-3xl mx-auto mt-10 px-4">
      <Link to="/organiser/opportunities" className="text-sm underline">Back to my opportunities</Link>
      {toast && <div className="border-2 border-gray-800 bg-gray-100 rounded p-2 my-3 font-semibold">{toast}</div>}
      <div className="flex justify-between items-center mt-2">
        <h1 className="text-2xl font-bold">{opportunity.title}</h1>
        {opportunity.status === 'closed' && <span className="border border-dashed rounded-full px-2 text-sm text-gray-600">Closed</span>}
      </div>
      <EventTabs id={id} rosterCount={volunteers.length} />
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="font-semibold">{opportunity.approvedCount} of {opportunity.capacity} places filled</p>
          <p className="text-sm text-gray-600">Approved volunteers for this event. Use this list to contact them before the day.</p>
        </div>
        <button
          type="button"
          onClick={copyEmails}
          disabled={empty}
          className="bg-gray-800 text-white px-3 py-1 rounded text-sm disabled:bg-gray-300 disabled:text-gray-600 disabled:cursor-not-allowed"
        >
          Copy all emails
        </button>
      </div>
      {empty ? (
        <div className="border-2 border-dashed rounded p-8 text-center text-gray-600">
          <p className="font-semibold text-gray-800">No approved volunteers yet</p>
          <p className="text-sm">Approve applicants on the Applicants tab and they appear here with their contact details.</p>
        </div>
      ) : (
        <div className="border rounded">
          {volunteers.map((v) => (
            <div key={v.email} className="flex justify-between items-center border-b last:border-b-0 p-3">
              <div>
                <strong>{v.name}</strong>
                <p className="text-sm text-gray-600">{v.email}</p>
              </div>
              <span className="border rounded-full px-2 text-sm">Approved</span>
            </div>
          ))}
        </div>
      )}
      <p className="text-xs italic text-gray-600 mt-3">Only approved volunteers appear here. Pending, rejected and withdrawn applicants are never sent to the browser.</p>
    </div>
  );
};

export default Roster;
