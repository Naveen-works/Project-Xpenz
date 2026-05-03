import { Lightbulb } from 'lucide-react';

const Insights = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Insights</h1>
          <p className="text-gray-500">Smart analysis of your spending patterns</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-12 shadow-lg text-white flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mb-6">
          <Lightbulb size={40} className="text-white" />
        </div>
        <h2 className="text-2xl font-bold mb-2">AI Engine Processing</h2>
        <p className="text-indigo-100 max-w-md">
          The Xpenz AI Insight engine requires at least 30 days of transaction history to generate meaningful patterns, predictions, and anomaly alerts. 
        </p>
      </div>
    </div>
  );
};

export default Insights;
