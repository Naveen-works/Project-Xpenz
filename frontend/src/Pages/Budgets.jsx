import { Wallet } from 'lucide-react';

const Budgets = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budgets</h1>
          <p className="text-gray-500">Plan your monthly spending</p>
        </div>
      </div>
      
      <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
          <Wallet size={40} className="text-indigo-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Budget Planner Coming Soon</h2>
        <p className="text-gray-500 max-w-md">
          We are currently building the advanced budget planner feature which will help you allocate funds across different categories with smart alerts.
        </p>
      </div>
    </div>
  );
};

export default Budgets;
