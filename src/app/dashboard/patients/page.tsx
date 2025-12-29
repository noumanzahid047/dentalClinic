import { Header } from '@/components/dashboard';
import { PatientList } from '@/components/patients';

export default function PatientsPage() {
  return (
    <>
      <Header title="Patients" />
      <div className="p-6">
        <PatientList />
      </div>
    </>
  );
}
