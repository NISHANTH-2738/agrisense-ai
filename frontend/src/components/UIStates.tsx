import React from 'react';
import { Loader2, AlertTriangle, FileQuestion } from 'lucide-react';

export function LoadingSpinner({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-gray-500 w-full h-full min-h-[200px]">
      <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
      <p>{message}</p>
    </div>
  );
}

export function ErrorState({ message = 'An error occurred.', retry }: { message?: string, retry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-red-500 w-full h-full min-h-[200px]">
      <AlertTriangle className="w-12 h-12 mb-4" />
      <p className="font-semibold">{message}</p>
      {retry && (
        <button 
          onClick={retry}
          className="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title = 'No Data', message = 'There is nothing to display here.' }: { title?: string, message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-gray-400 w-full h-full min-h-[200px] border-2 border-dashed border-gray-200 rounded-xl">
      <FileQuestion className="w-12 h-12 mb-4" />
      <h3 className="text-lg font-medium text-gray-600 mb-1">{title}</h3>
      <p className="text-sm">{message}</p>
    </div>
  );
}

export function BackendRequired({ feature }: { feature: string }) {
  return (
    <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-xl">
      <div className="flex items-start gap-3">
        <AlertTriangle className="text-yellow-600 mt-1 shrink-0" />
        <div>
          <h4 className="font-semibold text-yellow-800">Backend API Required</h4>
          <p className="text-sm text-yellow-700 mt-1">
            The feature <strong>{feature}</strong> is marked as BACKEND_REQUIRED.
            The frontend is prepared to display this data, but the corresponding FastAPI endpoint is missing or incomplete.
          </p>
        </div>
      </div>
    </div>
  );
}
