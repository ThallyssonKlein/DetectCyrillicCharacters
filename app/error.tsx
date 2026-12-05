"use client";

const ERROR_TITLE = "Algo deu errado";
const ERROR_DESCRIPTION = "Não foi possível exibir a análise. Não confie no texto antes de conferi-lo de novo.";
const RETRY_LABEL = "Tentar de novo";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main>
      <h1>{ERROR_TITLE}</h1>
      <p>{ERROR_DESCRIPTION}</p>
      <button type="button" onClick={() => retry()}>
        {RETRY_LABEL}
      </button>
    </main>
  );
}
