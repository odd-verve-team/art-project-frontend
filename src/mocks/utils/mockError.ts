export const getMockErrorStatus = (request: Request): number | null => {
  const requestError = new URL(request.url).searchParams.get('mock_error');
  const pageError =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('mock_error')
      : null;

  const rawError = requestError || pageError;
  if (!rawError) return null;

  return Number(rawError) || 500;
};
