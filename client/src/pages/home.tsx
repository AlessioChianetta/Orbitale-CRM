export default function Home() {
  return (
    <div className="bg-white min-h-screen flex flex-col items-center justify-center">
      <h1 className="text-6xl font-bold text-gray-900 mb-8">Ciao</h1>
      <div className="space-y-4">
        <a href="/crm" className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Apri CRM
        </a>
      </div>
    </div>
  );
}