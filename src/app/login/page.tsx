'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      setError('Por favor, completa ambos campos.');
      return;
    }

    const res = await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (res.ok) {
      router.push('/cutting');
    } else {
      setError('Credenciales incorrectas');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleLogin} className="bg-white shadow-xl rounded-xl p-8 w-full max-w-sm">
        <div className="flex justify-center mb-4">
          <Image src="/img/logo-mafac.png" alt="Logo MAFAC" width={48} height={48} priority />
        </div>
        <h2 className="text-xl font-bold text-center mb-4">Acceso a MAFAC</h2>
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <input
          required
          placeholder="Usuario"
          className="mb-4 p-2 border w-full"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          required
          type="password"
          placeholder="Contraseña"
          className="mb-4 p-2 border w-full"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" className="bg-black text-white w-full hover:bg-gray-800 cursor-pointer p-2">
          Entrar
        </button>
      </form>
    </div>
  );
}
