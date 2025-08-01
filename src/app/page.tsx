import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const cookieStore = await cookies();
  const isAuth = cookieStore.get('auth')?.value === 'true';

  if (isAuth) {
    redirect('/cutting');
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md text-center">
        <h1 className="text-2xl font-bold mb-4">Welcome to Mafac Cutting Tool</h1>
        <p className="mb-6 text-gray-600">Please log in to access the application.</p>
        <a
          href="/login"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          Go to Login
        </a>
      </div>
    </main>
  );
}
