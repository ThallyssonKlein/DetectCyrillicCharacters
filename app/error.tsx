"use client";

const ERROR_TITLE = "Something went wrong";
const ERROR_DESCRIPTION = "The analysis could not be displayed. Do not trust the text until you have checked it again.";
const RETRY_LABEL = "Try again";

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
