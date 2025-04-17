import type React from 'react';
import { GanttChart, Clock, MailQuestion, Loader2 } from 'lucide-react';
import { useAppStatus } from '@/context/AppStatusContext';

const AppClosedScreen: React.FC = () => {
  const { state } = useAppStatus();
  const { closeMessage, isLoading } = state;

  // Show a loading indicator while the app status is being fetched
  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary animate-spin" />
          <p className="text-lg font-medium text-white">Loading application status...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="relative w-full max-w-3xl px-6 py-20 mx-auto overflow-hidden text-center">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute w-64 h-64 rounded-full bg-blue-500/10 -top-20 -left-20 animate-pulse" />
          <div className="absolute w-96 h-96 rounded-full bg-purple-500/10 -bottom-40 -right-20 animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute w-24 h-24 rounded-full bg-pink-500/20 top-40 right-10 animate-pulse" style={{ animationDelay: '0.5s' }} />
        </div>

        {/* Main content */}
        <div className="relative z-10 bg-gray-800/60 backdrop-blur-md rounded-xl border border-gray-700 p-8 shadow-2xl">
          <div className="pb-8 mb-8 border-b border-gray-700/50">
            <div className="flex justify-center mb-6">
              <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-gray-700/60">
                <GanttChart className="w-14 h-14 text-primary animate-pulse" />
                <div className="absolute w-full h-full border-4 border-t-primary border-gray-700/30 rounded-full animate-spin" style={{ animationDuration: '3s' }} />
              </div>
            </div>
            <h1 className="mb-2 text-3xl font-bold text-white md:text-4xl">
              Temporarily Closed
            </h1>
            <p className="text-gray-300 md:text-lg">
              {closeMessage || "We're currently doing some maintenance. Please check back later."}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex items-start p-4 rounded-lg bg-gray-800/80">
              <Clock className="mr-3 text-blue-400 shrink-0" />
              <div className="text-left">
                <h3 className="mb-1 font-semibold text-white">Check Back Later</h3>
                <p className="text-sm text-gray-300">
                  We expect to be back online soon. Thank you for your patience.
                </p>
              </div>
            </div>
            <div className="flex items-start p-4 rounded-lg bg-gray-800/80">
              <MailQuestion className="mr-3 text-blue-400 shrink-0" />
              <div className="text-left">
                <h3 className="mb-1 font-semibold text-white">Need Help?</h3>
                <p className="text-sm text-gray-300">
                  If you have any questions, please contact your instructor or administrator.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-10 text-sm text-gray-400">
          <p>Reviewer App • Closed Mode</p>
        </div>
      </div>
    </div>
  );
};

export default AppClosedScreen;
