import { Suspense } from 'react';
import LinuxPage from '@/components/pageComponents/Linux/LinuxPage';
import Loader from '@/components/common/Loader';
export default function Page() {
  return (
    <Suspense fallback={<Loader />}>
      <LinuxPage />
    </Suspense>
  );
}
