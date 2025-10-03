'use client';

import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const res = await fetch('/api/logout', { method: 'POST' });
    if (res.ok) router.push('/login');
  };

  return (
    <button
      onClick={handleLogout}
      className="flex items-center gap-2 bg-gray-800 text-white hover:bg-gray-700 px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer"
    >
      <span className="text-base">🔓</span>
      <span>Cerrar sesión</span>
    </button>
  );
}
