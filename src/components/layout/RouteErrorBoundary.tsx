import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { ErrorMessage } from '@/components/ui/ErrorMessage';

export const RouteErrorBoundary = () => {
  const error = useRouteError();

  let title = 'Unexpected application error';
  let message = 'An unexpected error occurred while rendering this page.';

  if (isRouteErrorResponse(error)) {
    title = `Error ${error.status}`;
    message = error.statusText || message;
  } else if (error instanceof Error && error.message) {
    message = error.message;
  }

  return (
    <div className="min-h-dvh bg-background text-primary flex flex-col justify-center">
      <ErrorMessage
        title={title}
        message={message}
        onRetry={() => window.location.reload()}
        retryLabel="Reload Page"
        actionLabel="Back to Home"
        actionTo="/"
      />
    </div>
  );
};
