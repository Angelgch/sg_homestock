import { getSession } from '@/lib/session';
import LeaveButton from './LeaveButton';

export default async function HouseInfo() {
  const session = await getSession();
  if (!session) return null;

  return (
    <div className="mb-4 rounded-xl border-2 border-black bg-white p-4 text-sm">
      <p className="font-bold">
        {session.houseName}: hola, {session.member}
        <span className="ml-2 rounded-full border border-black px-2 text-xs font-normal">
          {session.role === 'admin' ? 'Admin' : 'Miembro'}
        </span>
      </p>
      <p>Código de invitación: <span className="font-mono font-bold">{session.code}</span></p>
      <LeaveButton />
    </div>
  );
}
