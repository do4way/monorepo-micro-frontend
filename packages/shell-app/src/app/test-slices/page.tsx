import { DashboardExample } from '../../components/DashboardExample';

export default function TestSlicesPage() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Test Slice Pattern</h1>
      <p className="mb-6">
        This page demonstrates the Zustand slice pattern with both global and local state management.
      </p>
      <DashboardExample />
    </div>
  );
}