import { Header } from '@/components/dashboard';
import { AppointmentCalendar } from '@/components/appointments';

export default function AppointmentsPage() {
  return (
    <>
      <Header title="Appointments" />
      <div className="p-6">
        <AppointmentCalendar />
      </div>
    </>
  );
}
