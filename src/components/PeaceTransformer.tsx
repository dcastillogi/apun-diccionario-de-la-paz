import { useState } from 'react';

interface TransformResult {
    original: string;
    transformed: string;
}

export default function PeaceTransformer() {
    const [message, setMessage] = useState('');
    const [result, setResult] = useState<TransformResult | null>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const recommendations = [
        'Voy a matar el tiempo',
        'Me muero de la risa',
        'Está que explota de rabia'
    ];

    const handleRecommendationClick = (text: string) => {
        setMessage(text);
        setError('');
        setResult(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!message.trim()) {
            setError('Por favor, ingresa una expresión para transformar.');
            return;
        }

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const response = await fetch('/v1', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: message.trim() })
            });

            if (!response.ok) {
                if (response.status === 429) {
                    throw new Error('Has alcanzado el límite de solicitudes por minuto. Por favor, espera un momento antes de intentar nuevamente.');
                } else if (response.status >= 500) {
                    const errorData = await response.json();
                    if (errorData.details && errorData.details.includes('Too many requests')) {
                        throw new Error('Has alcanzado el límite de solicitudes por minuto. Por favor, espera un momento antes de intentar nuevamente.');
                    }
                    throw new Error('Error interno del servidor. Por favor, inténtalo más tarde.');
                } else {
                    throw new Error('Error al procesar la solicitud. Por favor, inténtalo nuevamente.');
                }
            }

            const data = await response.json();
            setResult(data);

        } catch (err) {
            console.error('Error:', err);
            setError(err instanceof Error ? err.message : 'Error de conexión. Por favor, verifica tu conexión a internet e inténtalo nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-8 pl-12 lg:pl-24 pb-42 flex items-center">
            <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

                <div className="space-y-8 animate-fade-in">
                    <div className="text-center lg:text-left">
                        <h1 className="text-5xl font-bold text-dark-blue mb-4 animate-slide-down">
                            Diccionario de la Paz
                        </h1>
                        <p className="text-xl text-gray-600 animate-slide-up">
                            Transforma expresiones de guerra en expresiones de paz
                        </p>
                    </div>

                    <div className="animate-fade-in-delay">
                        <p className="text-lg font-medium text-gray-700 mb-4">Prueba estos ejemplos:</p>
                        <div className="space-y-3">
                            {recommendations.map((text, index) => (
                                <button
                                    key={index}
                                    className="block w-full text-left px-6 py-4 bg-white border-2 border-blue-200 text-blue-800 hover:bg-blue-50 hover:border-blue-300 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                                    onClick={() => handleRecommendationClick(text)}
                                >
                                    <span className="text-red-600 mr-2">⚔️</span>
                                    {text}
                                    <span className="text-green-600 ml-2">→ 🕊️</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in-delay-2">
                        <div className="relative">
                            <input
                                type="text"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Escribe una expresión de guerra..."
                                className="w-full px-6 py-4 text-lg border-2 border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-200 outline-none transition-all duration-300 bg-white shadow-lg"
                            />
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                                ⚔️
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full px-8 py-4 text-lg font-semibold bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-xl"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Transformando...
                                </span>
                            ) : (
                                '🕊️ Transformar a Paz'
                            )}
                        </button>
                    </form>

                    {result && (
                        <div className="animate-slide-up bg-white p-6 border-l-4 border-green-500 shadow-xl">
                            <div className="space-y-4">
                                <div>
                                    <span className="text-sm font-bold text-red-600 uppercase tracking-wide">Guerra:</span>
                                    <p className="text-lg text-gray-800 mt-1">⚔️ {result.original}</p>
                                </div>
                                <div className="border-t pt-4">
                                    <span className="text-sm font-bold text-green-600 uppercase tracking-wide">Paz:</span>
                                    <p className="text-xl text-green-700 font-semibold mt-1">🕊️ {result.transformed}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="animate-shake bg-red-50 border-l-4 border-red-500 p-6 shadow-lg">
                            <div className="flex items-center">
                                <span className="text-red-500 text-xl mr-3">⚠️</span>
                                <p className="text-red-700 font-medium">{error}</p>
                            </div>
                        </div>
                    )}

                    {loading && (
                        <div className="animate-pulse bg-blue-50 border-l-4 border-blue-500 p-6 shadow-lg">
                            <div className="flex items-center">
                                <span className="text-blue-500 text-xl mr-3">🔄</span>
                                <p className="text-blue-700 font-medium">Transformando expresión de guerra en expresión de paz...</p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="hidden lg:flex justify-center items-center animate-float">
                    <div className="relative">
                        <img
                            src="/peace.svg"
                            alt="Símbolo de Paz"
                            className="w-96 h-96 drop-shadow-2xl filter brightness-110"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}