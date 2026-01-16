import { FaSpinner } from "react-icons/fa";

const SkeletonPost = () => {
  return (
    <div className="animate-pulse w-full max-w-xl mx-auto bg-white rounded-lg shadow-md border border-gray-200 my-4">
      <div className="flex items-center p-4 space-x-4">
        <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-300 rounded w-3/4"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
      <div className="px-4 space-y-2 pb-4">
        <div className="h-4 bg-gray-300 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
      </div>
      <div className="bg-gray-200 h-64 w-full"></div>
      <div className="flex justify-between items-center px-4 py-4">
        <div className="h-4 w-24 bg-gray-300 rounded"></div>
        <div className="h-4 w-12 bg-gray-300 rounded"></div>
      </div>
    </div>
  );
};

const Loading = () => {
  return (
    <div className="relative min-h-screen">
      {/* Skeleton posts */}
      <div className="px-4 py-6">
        {[...Array(3)].map((_, i) => (
          <SkeletonPost key={i} />
        ))}
      </div>
    </div>
  );
};

export default Loading;
