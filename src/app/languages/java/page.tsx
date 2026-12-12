import JavaPage from '@/components/pageComponents/Java/JavaPage';
import { Suspense } from 'react';
import Loader from '@/components/common/Loader';

export default function Page() {
  return (
    <Suspense fallback={<Loader/>}>
      <JavaPage />
    </Suspense>
  );
}
