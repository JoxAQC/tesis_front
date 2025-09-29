"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnalysisStore } from "@/hooks/use-analysis-store";
import { analysisData as mockAnalysisData } from "@/lib/mock-data";

// 👇 Importa tu flow de Genkit renombrado como chatbot
import { chatbot } from "@/ai/flows/chatbot";

export default function DashboardPage() {
  const { results, url } = useAnalysisStore();
  const router = useRouter();
  const [summary, setSummary] = useState<string>("");
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const [input, setInput] = useState("");

  const data = results || mockAnalysisData;
  const businessName = url
    ? new URL(url).hostname.replace("www.", "")
    : "Sample Business";

  // 👉 Generar resumen automáticamente al cargar resultados
  useEffect(() => {
    if (data) {
      const context = `
        Estos son los resultados de análisis de sentimiento para el negocio ${businessName}.
        Contienen gráficos basados en Lexicon y BETO.
        - Lexicon incluye: ${Object.keys(data.lexicon_plots || {}).join(", ")}
        - BETO incluye: ${Object.keys(data.beto_plots || {}).join(", ")}
        Por favor, genera un resumen breve en español y una recomendación.
      `;
      chatbot({ reviews: context }).then((res) => {
        setSummary(res.keyPhrases.join("\n"));
        setMessages([{ role: "assistant", text: res.keyPhrases.join("\n") }]);
      });
    }
  }, [data, businessName]);

  // 👉 Enviar mensajes al chatbot
  const handleSend = async () => {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text: input }]);
    setInput("");

    const context = `
      Responde en español. 
      Basado en los análisis de los gráficos Lexicon y BETO ya procesados.
      Pregunta del usuario: ${input}
    `;
    const res = await chatbot({ reviews: context });
    setMessages((prev) => [
      ...prev,
      { role: "assistant", text: res.keyPhrases.join("\n") },
    ]);
  };

  return (
    <div className="container mx-auto px-0 md:px-6 py-0">
      {/* 🔥 Banner con imagen */}
      <div className="relative w-full h-64 md:h-80 rounded-b-2xl overflow-hidden mb-8 shadow-lg">
        <img
          src="https://images.pexels.com/photos/265087/pexels-photo-265087.jpeg"
          alt="Banner background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="relative z-10 flex flex-col justify-center h-full px-6 md:px-12">
          <h1 className="text-3xl md:text-5xl font-bold text-white drop-shadow-lg">
            Analysis Dashboard
          </h1>
          <p className="mt-2 text-lg md:text-xl text-white/80">
            Showing results for:{" "}
            <span className="font-semibold">{businessName}</span>
          </p>
        </div>
      </div>

      {/* 🔽 Contenido de gráficos */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* 🔑 Lexicon Plots */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Lexicon: Analysis</CardTitle>
            <CardDescription>
              Results generated using lexicon-based sentiment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.lexicon_plots ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.keys(data.lexicon_plots).map((key) => (
                  <div key={key} className="flex flex-col items-center">
                    <p className="text-sm font-medium mb-2">
                      {key.replace(/_/g, " ")}
                    </p>
                    <img
                      src={`data:image/png;base64,${data.lexicon_plots[key]}`}
                      alt={key}
                      className="rounded-lg shadow"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-40 w-full rounded-lg" />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 🔑 BETO Plots */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>BETO: Analysis</CardTitle>
            <CardDescription>
              Results generated using BETO sentiment model.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.beto_plots ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.keys(data.beto_plots).map((key) => (
                  <div key={key} className="flex flex-col items-center">
                    <p className="text-sm font-medium mb-2">
                      {key.replace(/_/g, " ")}
                    </p>
                    <img
                      src={`data:image/png;base64,${data.beto_plots[key]}`}
                      alt={key}
                      className="rounded-lg shadow"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-40 w-full rounded-lg" />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 🤖 Chatbot contextual */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Resumen y Chatbot</CardTitle>
          <CardDescription>
            Resumen automático de los análisis y chat en español.
          </CardDescription>
        </CardHeader>
        <CardContent>


          {/* Conversación */}
          <div className="space-y-2 max-h-60 overflow-y-auto border rounded-lg p-2 bg-white">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-2 rounded-lg text-sm ${
                  m.role === "assistant"
                    ? "bg-blue-100 text-blue-900"
                    : "bg-gray-200 text-gray-800 self-end"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          {/* Input para preguntas */}
          <div className="mt-4 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 p-2 border rounded-lg"
              placeholder="Haz una pregunta sobre los gráficos..."
            />
            <button
              onClick={handleSend}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg"
            >
              Enviar
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
